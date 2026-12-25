import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';

@Injectable()
export class ManagerGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const user = context.switchToHttp().getRequest().saleUser;
    if (!user || !['admin', 'manager'].includes(user.role)) throw new ForbiddenException('Manager permission required');
    return true;
  }
}
