import { storefront } from "./storefront";
import type { Product, Collection, Cart, Customer, CustomerAccessToken } from "./types";

// ===== GraphQL Queries & Mutations =====

const PRODUCT_LIST_FRAGMENT = `
  fragment ProductList on Product {
    id title handle
    featuredImage { url altText }
    priceRange { minVariantPrice { amount currencyCode } }
  }
`;

const PRODUCT_FULL_FRAGMENT = `
  fragment ProductFull on Product {
    id title handle description descriptionHtml tags
    featuredImage { url altText width height }
    images(first: 8) { edges { node { url altText width height } } }
    priceRange { minVariantPrice { amount currencyCode } maxVariantPrice { amount currencyCode } }
    options { id name values }
    variants(first: 100) {
      edges {
        node {
          id title availableForSale
          selectedOptions { name value }
          price { amount currencyCode }
          compareAtPrice { amount currencyCode }
          image { url altText }
        }
      }
    }
  }
`;

// ===== 产品 =====

/** 首页精选产品 */
export async function getFeaturedProducts(first = 8) {
  const data = await storefront<{
    products: { edges: { node: Product }[] };
  }>(
    `${PRODUCT_LIST_FRAGMENT}
     query getProducts($first: Int!) {
       products(first: $first, sortKey: BEST_SELLING) {
         edges { node { ...ProductList } }
       }
     }`,
    { first },
    { revalidate: 600 }
  );
  return data.products.edges.map((e) => e.node);
}

/** 产品详情（通过 handle） */
export async function getProduct(handle: string) {
  const data = await storefront<{
    productByHandle: Product;
  }>(
    `${PRODUCT_FULL_FRAGMENT}
     query getProduct($handle: String!) {
       productByHandle(handle: $handle) { ...ProductFull }
     }`,
    { handle },
    { revalidate: 300 }
  );
  return data.productByHandle;
}

/** 所有产品 handle（用于静态生成） */
export async function getAllProductHandles() {
  const data = await storefront<{
    products: { edges: { node: { handle: string } }[] };
  }>(
    `query getAllHandles {
      products(first: 250) {
        edges { node { handle } }
      }
    }`,
    undefined,
    { revalidate: 3600 }
  );
  return data.products.edges.map((e) => e.node.handle);
}

// ===== 集合 =====

/** 集合页产品 */
export async function getCollection(handle: string, first = 24) {
  const data = await storefront<{
    collection: Collection;
  }>(
    `${PRODUCT_LIST_FRAGMENT}
     query getCollection($handle: String!, $first: Int!) {
       collection(handle: $handle) {
         id title description handle
         image { url altText }
         products(first: $first) {
           edges { node { ...ProductList } }
         }
       }
     }`,
    { handle, first },
    { revalidate: 600 }
  );
  return data.collection;
}

/** 所有集合 handle */
export async function getAllCollectionHandles() {
  const data = await storefront<{
    collections: { edges: { node: { handle: string } }[] };
  }>(
    `query { collections(first: 250) { edges { node { handle } } } }`,
    undefined,
    { revalidate: 3600 }
  );
  return data.collections.edges.map((e) => e.node.handle);
}

// ===== 搜索 =====

export async function searchProducts(query: string, first = 20) {
  const data = await storefront<{
    search: { edges: { node: Product }[] };
  }>(
    `${PRODUCT_LIST_FRAGMENT}
     query search($query: String!, $first: Int!) {
       search(query: $query, first: $first, types: [PRODUCT]) {
         edges { node { ... on Product { ...ProductList } } }
       }
     }`,
    { query, first }
  );
  return data.search.edges.map((e) => e.node);
}

// ===== 购物车 =====

export async function createCart() {
  const data = await storefront<{
    cartCreate: { cart: Cart };
  }>(
    `mutation cartCreate {
      cartCreate { cart { id checkoutUrl totalQuantity
        cost { totalAmount { amount currencyCode } }
        lines(first: 50) {
          edges { node { id quantity
            merchandise { ... on ProductVariant { id title
              image { url altText }
              price { amount currencyCode }
              product { handle title }
              selectedOptions { name value }
            }}
            cost { totalAmount { amount currencyCode } }
          }}
        }
      }}
    }`
  );
  return data.cartCreate.cart;
}

export async function getCart(cartId: string) {
  const data = await storefront<{ cart: Cart | null }>(
    `query getCart($cartId: ID!) {
      cart(id: $cartId) { id checkoutUrl totalQuantity
        cost { totalAmount { amount currencyCode } }
        lines(first: 50) {
          edges { node { id quantity
            merchandise { ... on ProductVariant { id title
              image { url altText }
              price { amount currencyCode }
              product { handle title }
              selectedOptions { name value }
            }}
            cost { totalAmount { amount currencyCode } }
          }}
        }
      }
    }`,
    { cartId }
  );
  return data.cart;
}

export async function addToCart(cartId: string, variantId: string, quantity = 1) {
  const data = await storefront<{
    cartLinesAdd: { cart: Cart };
  }>(
    `mutation addToCart($cartId: ID!, $lines: [CartLineInput!]!) {
      cartLinesAdd(cartId: $cartId, lines: $lines) {
        cart { id checkoutUrl totalQuantity
          cost { totalAmount { amount currencyCode } }
          lines(first: 50) {
            edges { node { id quantity
              merchandise { ... on ProductVariant { id title
                image { url altText }
                price { amount currencyCode }
                product { handle title }
                selectedOptions { name value }
              }}
              cost { totalAmount { amount currencyCode } }
            }}
          }
        }
      }
    }`,
    { cartId, lines: [{ merchandiseId: variantId, quantity }] }
  );
  return data.cartLinesAdd.cart;
}

export async function updateCartLine(cartId: string, lineId: string, quantity: number) {
  const data = await storefront<{
    cartLinesUpdate: { cart: Cart };
  }>(
    `mutation updateCart($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
      cartLinesUpdate(cartId: $cartId, lines: $lines) {
        cart { id checkoutUrl totalQuantity
          cost { totalAmount { amount currencyCode } }
          lines(first: 50) {
            edges { node { id quantity
              merchandise { ... on ProductVariant { id title
                image { url altText }
                price { amount currencyCode }
              }}
              cost { totalAmount { amount currencyCode } }
            }}
          }
        }
      }
    }`,
    { cartId, lines: [{ id: lineId, quantity }] }
  );
  return data.cartLinesUpdate.cart;
}

export async function removeCartLine(cartId: string, lineId: string) {
  const data = await storefront<{
    cartLinesRemove: { cart: Cart };
  }>(
    `mutation removeCart($cartId: ID!, $lineIds: [ID!]!) {
      cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
        cart { id checkoutUrl totalQuantity
          cost { totalAmount { amount currencyCode } }
          lines(first: 50) { edges { node { id quantity
            merchandise { ... on ProductVariant { id title } }
          }}}
        }
      }
    }`,
    { cartId, lineIds: [lineId] }
  );
  return data.cartLinesRemove.cart;
}

// ===== 客户认证 =====

/** 客户注册 */
export async function customerCreate(input: {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}) {
  const data = await storefront<{
    customerCreate: { customer: Customer | null; customerUserErrors: { message: string }[] };
  }>(
    `mutation customerCreate($input: CustomerCreateInput!) {
      customerCreate(input: $input) {
        customer { id firstName lastName email displayName }
        customerUserErrors { message field }
      }
    }`,
    { input }
  );
  return data.customerCreate;
}

/** 登录 → 获取 access token */
export async function customerAccessTokenCreate(email: string, password: string) {
  const data = await storefront<{
    customerAccessTokenCreate: {
      customerAccessToken: CustomerAccessToken | null;
      customerUserErrors: { message: string }[];
    };
  }>(
    `mutation customerAccessTokenCreate($input: CustomerAccessTokenCreateInput!) {
      customerAccessTokenCreate(input: $input) {
        customerAccessToken { accessToken expiresAt }
        customerUserErrors { message }
      }
    }`,
    { input: { email, password } }
  );
  return data.customerAccessTokenCreate;
}

/** 退出登录 → 销毁 access token */
export async function customerAccessTokenDelete(token: string) {
  const data = await storefront<{
    customerAccessTokenDelete: { deletedAccessToken: string | null };
  }>(
    `mutation customerAccessTokenDelete($customerAccessToken: String!) {
      customerAccessTokenDelete(customerAccessToken: $customerAccessToken) {
        deletedAccessToken
      }
    }`,
    { customerAccessToken: token }
  );
  return data.customerAccessTokenDelete;
}

/** 获取已登录客户信息 */
export async function getCustomer(token: string): Promise<Customer | null> {
  const data = await storefront<{ customer: Customer | null }>(
    `query getCustomer($customerAccessToken: String!) {
      customer(customerAccessToken: $customerAccessToken) {
        id firstName lastName email displayName phone
        defaultAddress { address1 city province zip country }
        addresses(first: 5) {
          edges { node { id address1 city province zip country } }
        }
        orders(first: 20) {
          edges { node { name orderNumber processedAt financialStatus fulfillmentStatus
            totalPrice { amount currencyCode }
          }}
        }
      }
    }`,
    { customerAccessToken: token }
  );
  return data.customer;
}

/** 续期 access token（token 过期前调用） */
export async function customerAccessTokenRenew(token: string) {
  const data = await storefront<{
    customerAccessTokenRenew: {
      customerAccessToken: CustomerAccessToken | null;
      userErrors: { message: string }[];
    };
  }>(
    `mutation customerAccessTokenRenew($customerAccessToken: String!) {
      customerAccessTokenRenew(customerAccessToken: $customerAccessToken) {
        customerAccessToken { accessToken expiresAt }
        userErrors { message }
      }
    }`,
    { customerAccessToken: token }
  );
  return data.customerAccessTokenRenew;
}

/** 发送密码重置邮件 */
export async function customerRecover(email: string) {
  const data = await storefront<{
    customerRecover: { customerUserErrors: { message: string }[] };
  }>(
    `mutation customerRecover($email: String!) {
      customerRecover(email: $email) { customerUserErrors { message } }
    }`,
    { email }
  );
  return data.customerRecover;
}
