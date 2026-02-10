import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksService {
    constructor(private prisma: PrismaService) { }

    /**
     * Creates a new task record in the database.
     * @param userId The ID of the owner.
     * @param createTaskDto The task details.
     */
    async create(userId: string, createTaskDto: CreateTaskDto) {
        return this.prisma.task.create({
            data: {
                ...createTaskDto,
                userId,
            },
        });
    }

    /**
     * Retrieves all tasks for a specific user, ordered by creation date.
     */
    async findAll(userId: string) {
        return this.prisma.task.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });
    }

    async findOne(userId: string, id: string) {
        const task = await this.prisma.task.findFirst({
            where: { id, userId },
        });
        if (!task) {
            throw new NotFoundException(`Task with ID ${id} not found`);
        }
        return task;
    }

    async update(userId: string, id: string, updateTaskDto: UpdateTaskDto) {
        const task = await this.findOne(userId, id); // Ensure existence and ownership
        return this.prisma.task.update({
            where: { id: task.id },
            data: updateTaskDto,
        });
    }

    async remove(userId: string, id: string) {
        const task = await this.findOne(userId, id); // Ensure existence and ownership
        return this.prisma.task.delete({
            where: { id: task.id },
        });
    }
}
