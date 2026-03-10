import { IsInt, IsPositive, IsUUID } from 'class-validator';

export class UpdateCartDto {
    @IsUUID()
    productId: string;

    @IsInt()
    @IsPositive()
    quantity: number;
}
