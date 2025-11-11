import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsOptional, IsPositive, Min } from "class-validator";

export class PaginationDto {
    @ApiProperty({
        default: 10, description: 'How many rows do you need'
    })
    @IsOptional()
    @IsPositive()
    @Type(() => Number)//realizar la conversion de string a number
    //Transformar a numero el string que vien por defecto
    limit?: number;

     @ApiProperty({
        default: 10, description: 'How many rows do you want to skip'
    })
    @IsOptional()
    @Min(0)
    @Type(() => Number)//realizar la conversion de string a number
    offset?: number;
}