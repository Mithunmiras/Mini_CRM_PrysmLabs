import { Test, TestingModule } from '@nestjs/testing';
import { TasksService } from './tasks.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { Role, TaskStatus } from '@prisma/client';

describe('TasksService', () => {
  let service: TasksService;
  let prisma: PrismaService;

  const mockPrismaService = {
    task: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
    },
    customer: {
      findUnique: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
    prisma = module.get<PrismaService>(PrismaService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const createTaskDto = {
      title: 'Test Task',
      description: 'Test Description',
      assignedTo: 'employee-id',
      customerId: 'customer-id',
      status: TaskStatus.PENDING,
    };

    it('should successfully create a task', async () => {
      const mockEmployee = { id: 'employee-id', role: Role.EMPLOYEE };
      const mockCustomer = { id: 'customer-id', name: 'Customer' };
      const mockTask = {
        id: 'task-id',
        ...createTaskDto,
        assignedToId: createTaskDto.assignedTo,
        assignedTo: { id: 'employee-id', name: 'Employee', email: 'emp@test.com' },
        customer: { id: 'customer-id', name: 'Customer', email: 'cust@test.com', phone: '+1' },
      };

      mockPrismaService.user.findUnique.mockResolvedValue(mockEmployee);
      mockPrismaService.customer.findUnique.mockResolvedValue(mockCustomer);
      mockPrismaService.task.create.mockResolvedValue(mockTask);

      const result = await service.create(createTaskDto);

      expect(result).toEqual(mockTask);
    });

    it('should throw NotFoundException if assigned user not found', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(service.create(createTaskDto)).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if assigned user is not EMPLOYEE', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue({ id: 'admin-id', role: Role.ADMIN });

      await expect(service.create(createTaskDto)).rejects.toThrow(BadRequestException);
    });

    it('should throw NotFoundException if customer not found', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue({ id: 'employee-id', role: Role.EMPLOYEE });
      mockPrismaService.customer.findUnique.mockResolvedValue(null);

      await expect(service.create(createTaskDto)).rejects.toThrow(NotFoundException);
    });
  });

  describe('findAll', () => {
    it('should return all tasks for ADMIN', async () => {
      const mockTasks = [{ id: 'task-1' }, { id: 'task-2' }];
      mockPrismaService.task.findMany.mockResolvedValue(mockTasks);

      const result = await service.findAll('admin-id', Role.ADMIN);

      expect(result).toEqual(mockTasks);
      expect(mockPrismaService.task.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: {} }),
      );
    });

    it('should return only assigned tasks for EMPLOYEE', async () => {
      const mockTasks = [{ id: 'task-1' }];
      mockPrismaService.task.findMany.mockResolvedValue(mockTasks);

      const result = await service.findAll('employee-id', Role.EMPLOYEE);

      expect(result).toEqual(mockTasks);
      expect(mockPrismaService.task.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { assignedToId: 'employee-id' } }),
      );
    });
  });

  describe('updateStatus', () => {
    const updateDto = { status: TaskStatus.IN_PROGRESS };

    it('should update task status for ADMIN', async () => {
      const mockTask = { id: 'task-id', assignedToId: 'other-employee' };
      const updatedTask = { ...mockTask, status: TaskStatus.IN_PROGRESS };

      mockPrismaService.task.findUnique.mockResolvedValue(mockTask);
      mockPrismaService.task.update.mockResolvedValue(updatedTask);

      const result = await service.updateStatus('task-id', updateDto, 'admin-id', Role.ADMIN);

      expect(result.status).toEqual(TaskStatus.IN_PROGRESS);
    });

    it('should update task status for EMPLOYEE if task is assigned to them', async () => {
      const mockTask = { id: 'task-id', assignedToId: 'employee-id' };
      const updatedTask = { ...mockTask, status: TaskStatus.IN_PROGRESS };

      mockPrismaService.task.findUnique.mockResolvedValue(mockTask);
      mockPrismaService.task.update.mockResolvedValue(updatedTask);

      const result = await service.updateStatus('task-id', updateDto, 'employee-id', Role.EMPLOYEE);

      expect(result.status).toEqual(TaskStatus.IN_PROGRESS);
    });

    it('should throw ForbiddenException if EMPLOYEE tries to update unassigned task', async () => {
      const mockTask = { id: 'task-id', assignedToId: 'other-employee' };
      mockPrismaService.task.findUnique.mockResolvedValue(mockTask);

      await expect(
        service.updateStatus('task-id', updateDto, 'employee-id', Role.EMPLOYEE),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw NotFoundException if task not found', async () => {
      mockPrismaService.task.findUnique.mockResolvedValue(null);

      await expect(
        service.updateStatus('non-existent', updateDto, 'user-id', Role.ADMIN),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
