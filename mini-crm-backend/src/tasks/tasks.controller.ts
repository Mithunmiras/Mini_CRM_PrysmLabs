import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { TasksService } from './tasks.service';
import { CreateTaskDto, UpdateTaskStatusDto } from './dto';
import { JwtAuthGuard, RolesGuard } from '../auth/guards';
import { Roles, CurrentUser } from '../auth/decorators';

interface UserPayload {
  id: string;
  name: string;
  email: string;
  role: Role;
}

@ApiTags('Tasks')
@ApiBearerAuth()
@Controller('tasks')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create a new task (Admin only)' })
  @ApiBody({ type: CreateTaskDto })
  @ApiResponse({
    status: 201,
    description: 'Task created successfully',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string', example: 'uuid-string' },
        title: { type: 'string', example: 'Follow up with customer' },
        description: { type: 'string', example: 'Schedule a call to discuss the proposal' },
        status: { type: 'string', example: 'PENDING' },
        createdAt: { type: 'string', example: '2024-01-01T00:00:00.000Z' },
        updatedAt: { type: 'string', example: '2024-01-01T00:00:00.000Z' },
        assignedTo: {
          type: 'object',
          properties: {
            id: { type: 'string', example: 'uuid-string' },
            name: { type: 'string', example: 'John Doe' },
            email: { type: 'string', example: 'john@example.com' },
          },
        },
        customer: {
          type: 'object',
          properties: {
            id: { type: 'string', example: 'uuid-string' },
            name: { type: 'string', example: 'Acme Corporation' },
            email: { type: 'string', example: 'contact@acme.com' },
            phone: { type: 'string', example: '+1234567890' },
          },
        },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Bad Request - Validation failed or assignedTo is not an EMPLOYEE' })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid or missing token' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  @ApiResponse({ status: 404, description: 'Customer or assigned user not found' })
  create(@Body() createTaskDto: CreateTaskDto) {
    return this.tasksService.create(createTaskDto);
  }

  @Get()
  @Roles(Role.ADMIN, Role.EMPLOYEE)
  @ApiOperation({ summary: 'Get all tasks (Admin: all tasks, Employee: only assigned tasks)' })
  @ApiResponse({
    status: 200,
    description: 'List of tasks',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string', example: 'uuid-string' },
          title: { type: 'string', example: 'Follow up with customer' },
          description: { type: 'string', example: 'Schedule a call to discuss the proposal' },
          status: { type: 'string', example: 'PENDING' },
          createdAt: { type: 'string', example: '2024-01-01T00:00:00.000Z' },
          updatedAt: { type: 'string', example: '2024-01-01T00:00:00.000Z' },
          assignedTo: {
            type: 'object',
            properties: {
              id: { type: 'string', example: 'uuid-string' },
              name: { type: 'string', example: 'John Doe' },
              email: { type: 'string', example: 'john@example.com' },
            },
          },
          customer: {
            type: 'object',
            properties: {
              id: { type: 'string', example: 'uuid-string' },
              name: { type: 'string', example: 'Acme Corporation' },
              email: { type: 'string', example: 'contact@acme.com' },
              phone: { type: 'string', example: '+1234567890' },
            },
          },
        },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid or missing token' })
  @ApiResponse({ status: 403, description: 'Forbidden - Access denied' })
  findAll(@CurrentUser() user: UserPayload) {
    return this.tasksService.findAll(user.id, user.role);
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.EMPLOYEE)
  @ApiOperation({ summary: 'Get task by ID' })
  @ApiParam({ name: 'id', description: 'Task ID', type: 'string' })
  @ApiResponse({
    status: 200,
    description: 'Task details',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string', example: 'uuid-string' },
        title: { type: 'string', example: 'Follow up with customer' },
        description: { type: 'string', example: 'Schedule a call to discuss the proposal' },
        status: { type: 'string', example: 'PENDING' },
        createdAt: { type: 'string', example: '2024-01-01T00:00:00.000Z' },
        updatedAt: { type: 'string', example: '2024-01-01T00:00:00.000Z' },
        assignedTo: {
          type: 'object',
          properties: {
            id: { type: 'string', example: 'uuid-string' },
            name: { type: 'string', example: 'John Doe' },
            email: { type: 'string', example: 'john@example.com' },
          },
        },
        customer: {
          type: 'object',
          properties: {
            id: { type: 'string', example: 'uuid-string' },
            name: { type: 'string', example: 'Acme Corporation' },
            email: { type: 'string', example: 'contact@acme.com' },
            phone: { type: 'string', example: '+1234567890' },
          },
        },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid or missing token' })
  @ApiResponse({ status: 403, description: 'Forbidden - Employees can only view their own tasks' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  findOne(@Param('id') id: string, @CurrentUser() user: UserPayload) {
    return this.tasksService.findOne(id, user.id, user.role);
  }

  @Patch(':id/status')
  @Roles(Role.ADMIN, Role.EMPLOYEE)
  @ApiOperation({ summary: 'Update task status (Employees can only update their own tasks)' })
  @ApiParam({ name: 'id', description: 'Task ID', type: 'string' })
  @ApiBody({ type: UpdateTaskStatusDto })
  @ApiResponse({
    status: 200,
    description: 'Task status updated successfully',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string', example: 'uuid-string' },
        title: { type: 'string', example: 'Follow up with customer' },
        description: { type: 'string', example: 'Schedule a call to discuss the proposal' },
        status: { type: 'string', example: 'IN_PROGRESS' },
        createdAt: { type: 'string', example: '2024-01-01T00:00:00.000Z' },
        updatedAt: { type: 'string', example: '2024-01-01T00:00:00.000Z' },
        assignedTo: {
          type: 'object',
          properties: {
            id: { type: 'string', example: 'uuid-string' },
            name: { type: 'string', example: 'John Doe' },
            email: { type: 'string', example: 'john@example.com' },
          },
        },
        customer: {
          type: 'object',
          properties: {
            id: { type: 'string', example: 'uuid-string' },
            name: { type: 'string', example: 'Acme Corporation' },
            email: { type: 'string', example: 'contact@acme.com' },
            phone: { type: 'string', example: '+1234567890' },
          },
        },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Bad Request - Validation failed' })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid or missing token' })
  @ApiResponse({ status: 403, description: 'Forbidden - Employees can only update their own tasks' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  updateStatus(
    @Param('id') id: string,
    @Body() updateTaskStatusDto: UpdateTaskStatusDto,
    @CurrentUser() user: UserPayload,
  ) {
    return this.tasksService.updateStatus(id, updateTaskStatusDto, user.id, user.role);
  }
}
