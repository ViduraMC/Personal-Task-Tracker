import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TaskStatus } from '@prisma/client';

@Injectable()
export class DashboardService {
    constructor(private prisma: PrismaService) { }

    async getStats(userId: string) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay());

        // 1. Task Counts
        const totalTasks = await this.prisma.task.count({ where: { userId } });
        const completedTasks = await this.prisma.task.count({
            where: { userId, status: TaskStatus.COMPLETED },
        });
        const completedToday = await this.prisma.task.count({
            where: {
                userId,
                status: TaskStatus.COMPLETED,
                updatedAt: { gte: today },
            },
        });

        // 2. Time Tracked
        const timeEntriesToday = await this.prisma.timeEntry.findMany({
            where: {
                task: { userId },
                startTime: { gte: today },
                endTime: { not: null },
            },
            select: { duration: true },
        });

        const timeEntriesWeek = await this.prisma.timeEntry.findMany({
            where: {
                task: { userId },
                startTime: { gte: startOfWeek },
                endTime: { not: null },
            },
            select: { duration: true },
        });

        const totalDurationToday = timeEntriesToday.reduce(
            (acc, curr) => acc + (curr.duration || 0),
            0,
        );
        const totalDurationWeek = timeEntriesWeek.reduce(
            (acc, curr) => acc + (curr.duration || 0),
            0,
        );

        return {
            tasks: {
                total: totalTasks,
                completed: completedTasks,
                completedToday,
            },
            time: {
                today: totalDurationToday,
                week: totalDurationWeek,
            },
        };
    }
}
