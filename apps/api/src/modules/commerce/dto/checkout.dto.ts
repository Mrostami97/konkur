import { Transform } from "class-transformer";
import { ArrayMaxSize, ArrayMinSize, ArrayUnique, IsArray, IsInt, IsOptional, IsString, IsUUID, Max, MaxLength, Min } from "class-validator";
import { normaliseCode } from "./discount-code.dto";

export class CheckoutDto {
  @IsUUID()
  productId!: string;

  /** A discount code the buyer typed, if any. */
  @IsOptional()
  @Transform(({ value }) => normaliseCode(value))
  @IsString()
  @MaxLength(40)
  discountCode?: string;
}

export const MAX_ORDER_AMOUNT_RIAL = 2_147_483_647;

export class CartQuoteDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @ArrayUnique()
  @IsUUID(undefined, { each: true })
  productIds!: string[];

  @IsOptional()
  @Transform(({ value }) => normaliseCode(value))
  @IsString()
  @MaxLength(40)
  discountCode?: string;
}

export class CartCheckoutDto extends CartQuoteDto {
  @IsInt()
  @Min(0)
  @Max(MAX_ORDER_AMOUNT_RIAL)
  expectedTotalRial!: number;

  @Transform(({ value }) => typeof value === "string" ? value.toLowerCase() : value)
  @IsUUID()
  checkoutKey!: string;
}
