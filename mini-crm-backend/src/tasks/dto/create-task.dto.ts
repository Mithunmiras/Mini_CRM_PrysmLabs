import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';
import { TaskStatus } from '@prisma/client';

export class CreateTaskDto {
  @ApiProperty({
    description: 'Task title',
    example: 'Follow up with customer',
  })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({
    description: 'Task description',
    example: 'Schedule a call to discuss the proposal',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: 'Task status',
    enum: TaskStatus,
    default: TaskStatus.PENDING,
    required: false,
  })
  @IsEnum(TaskStatus)
  @IsOptional()
  status?: TaskStatus;

  @ApiProperty({
    description: 'ID of the employee to assign the task to',
    example: 'uuid-string',
  })
  @IsUUID()
  @IsNotEmpty()
  assignedTo: string;

  @ApiProperty({
    description: 'ID of the customer related to the task',
    example: 'uuid-string',
  })
  @IsUUID()
  @IsNotEmpty()
  customerId: string;
}
