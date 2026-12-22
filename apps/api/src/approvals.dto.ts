import {
  IsIn,
  IsOptional,
  MaxLength,
  IsString,
} from 'class-validator';

export class ApprovalDecisionDto {
  @IsIn(['approved', 'rejected'])
  status!: 'approved' | 'rejected';

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  decisionNote?: string;
}
