import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from './task.entity';

@Injectable()
export class TaskService {
  constructor(
    @InjectRepository(Task)
    private tasksRepo: Repository<Task>,
  ) {}

  getTasks() {
    return this.tasksRepo.find({ relations: ['user'] });
  }

  getTask(id: string) {
    return this.tasksRepo.findOne({ 
      where: { id: parseInt(id, 10) },
      relations: ['user'] 
    });
  }

  createTask(body: any) {
    const task = this.tasksRepo.create(body);
    return this.tasksRepo.save(task);
  }

  async updateTask(id: string, body: any) {
    await this.tasksRepo.update(parseInt(id, 10), body);
    return this.getTask(id);
  }

  deleteTask(id: string) {
    return this.tasksRepo.delete(parseInt(id, 10));
  }
}