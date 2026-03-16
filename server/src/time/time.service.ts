import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { StartTimeEntryDto } from './dto/start-time-entry.dto';

@Injectable()
export class TimeService {
    constructor(private prisma: PrismaService) { }

    /**
     * Starts a timer for a task.
     * Prevents multiple concurrent timers for the same task.
     */
    async startTimer(userId: string, startTimeEntryDto: StartTimeEntryDto) {
        // Verify task existence and ownership
        const task = await this.prisma.task.findFirst({
            where: { id: startTimeEntryDto.taskId, userId },
        });

        if (!task) {
            throw new NotFoundException('Task not found');
        }

        // Check for existing running timer for this task
        const runningEntry = await this.prisma.timeEntry.findFirst({
            where: { taskId: task.id, endTime: null },
        });

        if (runningEntry) {
            throw new BadRequestException('Timer already running for this task');
        }

        return this.prisma.timeEntry.create({
            data: {
                taskId: task.id,
                startTime: new Date(),
            },
        });
    }

    /**
     * Stops a running time entry.
     * Calculates duration in seconds.
     */
    async stopTimer(userId: string, timeEntryId: string) {
        // Find the entry and ensure it belongs to a task owned by the user
        const entry = await this.prisma.timeEntry.findFirst({
            where: {
                id: timeEntryId,
                task: { userId },
            },
        });

        if (!entry) {
            throw new NotFoundException('Time entry not found');
        }

        if (entry.endTime) {
            throw new BadRequestException('Timer already stopped');
        }

        const endTime = new Date();
        const duration = Math.floor(
            (endTime.getTime() - entry.startTime.getTime()) / 1000,
        ); // Calculate duration in seconds

        return this.prisma.timeEntry.update({
            where: { id: entry.id },
            data: {
                endTime,
                duration,
            },
        });
    }

    /**
     * Retrieves all time entries for a given task.
     */
    async getTaskTimeEntries(userId: string, taskId: string) {
        const task = await this.prisma.task.findFirst({
            where: { id: taskId, userId },
        });

        if (!task) {
            throw new NotFoundException('Task not found');
        }

        return this.prisma.timeEntry.findMany({
            where: { taskId },
            orderBy: { startTime: 'desc' },
        });
    }

    /**
     * Retrieves the currently active timer for the user, if any.
     */
    async getActiveTimer(userId: string) {
        return this.prisma.timeEntry.findFirst({
            where: {
                task: { userId },
                endTime: null,
            },
            include: { task: true },
        });
    }
}
