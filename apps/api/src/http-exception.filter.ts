import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import { Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import { DatabaseService } from './database.service';
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  constructor(private readonly db:DatabaseService){}
  catch(exception:unknown,host:ArgumentsHost) {
    const res=host.switchToHttp().getResponse<Response>();
    const req=host.switchToHttp().getRequest<Request & {requestId?:string;correlationId?:string;saleUser?:{organizationId:string}}>();
    const status=exception instanceof HttpException?exception.getStatus():HttpStatus.INTERNAL_SERVER_ERROR;
    const body=exception instanceof HttpException?exception.getResponse():null;
    const message=typeof body==='string'?body:typeof body==='object'&&body&&'message' in body?(body as {message:string|string[]}).message:'Internal server error';
    if(status>=500){
      const corr=req.correlationId&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(req.correlationId)?req.correlationId:randomUUID();
      const details={workflow_name:'NestJS Core API',failed_node:String(req.route?.path||'unknown'),error_message:'HTTP '+status,error_name:'BackendError',severity:'HIGH',action:'CHECK_SERVICE',occurred_at:new Date().toISOString(),request_id:req.requestId};
      // If PostgreSQL itself is unavailable the structured container log remains available.
      console.error(JSON.stringify({...details,correlation_id:corr}));
      void this.db.query(`WITH ins AS (
        INSERT INTO wf24_backend_alerts(organization_id,correlation_id,details)
        VALUES($1,$2,$3) RETURNING organization_id,correlation_id,details
      )
      INSERT INTO workflow_runs(organization_id,workflow_key,status,correlation_id,error,finished_at)
      SELECT organization_id,'WF-24','failed',correlation_id,details,now() FROM ins`,[req.saleUser?.organizationId||null,corr,JSON.stringify(details)]).catch(()=>console.error('WF-24 database alert queue unavailable'));
    }
    res.status(status).json({error:{code:status>=500?'INTERNAL_SERVER_ERROR':'HTTP_'+status,message},meta:{requestId:req.requestId,correlationId:req.correlationId}});
  }
}
