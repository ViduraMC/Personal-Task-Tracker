import { IsNotEmpty, IsUUID } from 'class-validator';

export class StartTimeEntryDto {
    @IsNotEmpty()
    @IsUUID()
    taskId: string;
}
