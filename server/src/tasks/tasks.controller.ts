import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    UseGuards,
    Request,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('tasks')
export class TasksController {
    constructor(private readonly tasksService: TasksService) { }

    /**
     * Creates a new task for the authenticated user.
     */
    @Post()
    create(@Request() req, @Body() createTaskDto: CreateTaskDto) {
        return this.tasksService.create(req.user.userId, createTaskDto);
    }

    /**
     * Retrieves all tasks belonging to the authenticated user.
     */
    @Get()
    findAll(@Request() req) {
        return this.tasksService.findAll(req.user.userId);
    }

    /**
     * Retrieves a single task by ID.
     */
    @Get(':id')
    findOne(@Request() req, @Param('id') id: string) {
        return this.tasksService.findOne(req.user.userId, id);
    }

    /**
     * Updates an existing task.
     */
    @Patch(':id')
    update(
        @Request() req,
        @Param('id') id: string,
        @Body() updateTaskDto: UpdateTaskDto,
    ) {
        return this.tasksService.update(req.user.userId, id, updateTaskDto);
    }

    @Delete(':id')
    remove(@Request() req, @Param('id') id: string) {
        return this.tasksService.remove(req.user.userId, id);
    }
}
