/**
 * Checkout UI Extension — 购物车商品一览
 * 运行位置：结账页（purchase.checkout.block.render）
 * 沙箱环境：Web Worker（不能直接 DOM 操作，只能用 Extension API）
 */
import {
  reactExtension,
  BlockStack,
  InlineLayout,
  Text,
  Image,
  Divider,
  Heading,
  useCartLines,
  useCurrency,
  useShippingAddress,
} from "@shopify/ui-extensions-react/checkout";

export default reactExtension(
  "purchase.checkout.block.render",
  () => <CartReview />
);

function CartReview() {
  const cartLines = useCartLines();
  const currency = useCurrency();
  const shippingAddress = useShippingAddress();

  return (
    <BlockStack spacing="loose">
      <Heading>订单摘要</Heading>

      {/* 购物车商品列表 */}
      <BlockStack spacing="base">
        {cartLines.map((line) => (
          <InlineLayout key={line.id} spacing="base" blockAlignment="center">
            {line.merchandise.image && (
              <Image
                source={line.merchandise.image.url}
                alt={line.merchandise.title}
                aspectRatio={1}
                style="width: 56px; border-radius: 4px;"
              />
            )}
            <BlockStack spacing="none">
              <Text size="medium" emphasis="bold">
                {line.merchandise.title}
              </Text>
              <Text size="small" appearance="subdued">
                {currency} {line.cost.totalAmount.amount} × {line.quantity}
              </Text>
            </BlockStack>
          </InlineLayout>
        ))}
      </BlockStack>

      <Divider />

      {/* 配送地址摘要 */}
      {shippingAddress && (
        <BlockStack spacing="none">
          <Text size="small" emphasis="bold">
            配送至：
          </Text>
          <Text size="small" appearance="subdued">
            {shippingAddress.firstName} {shippingAddress.lastName}
          </Text>
          <Text size="small" appearance="subdued">
            {shippingAddress.address1}
            {shippingAddress.address2 && `, ${shippingAddress.address2}`}
          </Text>
          <Text size="small" appearance="subdued">
            {shippingAddress.city}, {shippingAddress.provinceCode}{" "}
            {shippingAddress.zip}
          </Text>
        </BlockStack>
      )}
    </BlockStack>
  );
}
