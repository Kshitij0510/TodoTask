import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { AppService } from './app.service';

type CreateTodoBody = {
  title?: string;
};

type UpdateTodoBody = {
  title?: string;
  done?: boolean;
};

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('health')
  getHealth() {
    return { ok: true };
  }

  @Get('todos')
  getTodos() {
    return this.appService.getTodos();
  }

  @Post('todos')
  addTodo(@Body() body: CreateTodoBody) {
    return this.appService.addTodo(body.title ?? '');
  }

  @Patch('todos/:id')
  updateTodo(@Param('id') id: string, @Body() body: UpdateTodoBody) {
    return this.appService.updateTodo(Number(id), body);
  }

  @Patch('todos/:id/toggle')
  toggleTodo(@Param('id') id: string) {
    return this.appService.toggleTodo(Number(id));
  }

  @Delete('todos/:id')
  deleteTodo(@Param('id') id: string) {
    this.appService.deleteTodo(Number(id));
    return { ok: true };
  }
}
