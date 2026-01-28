import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto, UpdateTaskStatusDto } from './dto';
import { Role } from '@prisma/client';

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) {}

  async create(createTaskDto: CreateTaskDto) {
    const { title, description, status, assignedTo, customerId } = createTaskDto;

    // Verify that the assigned user exists and is an EMPLOYEE
    const assignedUser = await this.prisma.user.findUnique({
      where: { id: assignedTo },
    });

    if (!assignedUser) {
      throw new NotFoundException(`User with ID ${assignedTo} not found`);
    }

    if (assignedUser.role !== Role.EMPLOYEE) {
      throw new BadRequestException('Tasks can only be assigned to users with EMPLOYEE role');
    }

    // Verify that the customer exists
    const customer = await this.prisma.customer.findUnique({
      where: { id: customerId },
    });

    if (!customer) {
      throw new NotFoundException(`Customer with ID ${customerId} not found`);
    }

    // Create the task
    return this.prisma.task.create({
      data: {
        title,
        description,
        status: status || 'PENDING',
        assignedToId: assignedTo,
        customerId,
      },
      include: {
        assignedTo: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        customer: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });
  }

  async findAll(userId: string, userRole: Role) {
    const where = userRole === Role.ADMIN ? {} : { assignedToId: userId };

    return this.prisma.task.findMany({
      where,
      include: {
        assignedTo: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        customer: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string, userId: string, userRole: Role) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: {
        assignedTo: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        customer: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });

    if (!task) {
      throw new NotFoundException(`Task with ID ${id} not found`);
    }

    // Employees can only view their own tasks
    if (userRole === Role.EMPLOYEE && task.assignedToId !== userId) {
      throw new ForbiddenException('You can only view tasks assigned to you');
    }

    return task;
  }

  async updateStatus(id: string, updateTaskStatusDto: UpdateTaskStatusDto, userId: string, userRole: Role) {
    const task = await this.prisma.task.findUnique({
      where: { id },
    });

    if (!task) {
      throw new NotFoundException(`Task with ID ${id} not found`);
    }

    // Employees can only update status of their own tasks
    if (userRole === Role.EMPLOYEE && task.assignedToId !== userId) {
      throw new ForbiddenException('You can only update status of tasks assigned to you');
    }

    return this.prisma.task.update({
      where: { id },
      data: {
        status: updateTaskStatusDto.status,
      },
      include: {
        assignedTo: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        customer: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });
  }
}
