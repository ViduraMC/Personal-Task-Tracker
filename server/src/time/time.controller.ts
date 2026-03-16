import {
    Controller,
    Post,
    Body,
    UseGuards,
    Request,
    Param,
    Patch,
    Get,
} from '@nestjs/common';
import { TimeService } from './time.service';
import { StartTimeEntryDto } from './dto/start-time-entry.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('time')
export class TimeController {
    constructor(private readonly timeService: TimeService) { }

    /**
     * Starts a new timer for a specific task.
     */
    @Post('start')
    startTimer(@Request() req, @Body() startTimeEntryDto: StartTimeEntryDto) {
        return this.timeService.startTimer(req.user.userId, startTimeEntryDto);
    }

    /**
     * Stops a running timer given its entry ID.
     */
    @Patch(':id/stop')
    stopTimer(@Request() req, @Param('id') id: string) {
        return this.timeService.stopTimer(req.user.userId, id);
    }

    /**
     * Retrieves all time entries for a specific task.
     */
    @Get('task/:taskId')
    getTaskTimeEntries(@Request() req, @Param('taskId') taskId: string) {
        return this.timeService.getTaskTimeEntries(req.user.userId, taskId);
    }

    /**
     * Retrieves the currently running timer for the user.
     */
    @Get('active')
    getActiveTimer(@Request() req) {
        return this.timeService.getActiveTimer(req.user.userId);
    }
}
