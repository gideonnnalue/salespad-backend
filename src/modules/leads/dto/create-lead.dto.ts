import {
  IsString,
  IsEmail,
  IsOptional,
  ValidateIf,
  IsNotEmpty,
} from 'class-validator';

export class CreateLeadDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @ValidateIf((o: CreateLeadDto) => !o.phone)
  @IsEmail()
  @IsNotEmpty()
  email?: string;

  @ValidateIf((o: CreateLeadDto) => !o.email)
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  phone?: string;
}
