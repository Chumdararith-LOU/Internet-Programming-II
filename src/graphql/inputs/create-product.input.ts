import { InputType, Field, Float, ID } from '@nestjs/graphql';
import { IsString, IsNotEmpty, IsNumber, Min } from 'class-validator';

@InputType() 
export class CreateProductInput {
  @Field()
  @IsString()
  @IsNotEmpty({ message: 'Product name cannot be empty!' })
  name!: string;

  @Field(() => Float)
  @IsNumber()
  @Min(0.01, { message: 'Price must be greater than zero!' })
  price!: number;

  @Field(() => ID)
  @IsNumber()
  categoryId!: number;
}