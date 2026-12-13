import { EntityManager as CoreEntityManager } from '@mikro-orm/core';
import { EntityManager as PostgreSqlEntityManager } from '@mikro-orm/postgresql';
import { Global, Module } from '@nestjs/common';
import { SqliteDevLoginController } from '../modules/auth/sqlite-dev-login.controller.js';
import { TctCommentaryController } from '../modules/tct/tct-commentary.controller.js';
import { TctCommentaryService } from '../modules/tct/tct-commentary.service.js';
import { TctDomainReportController } from '../modules/tct/tct-domain-report.controller.js';
import { TctDomainReportService } from '../modules/tct/tct-domain-report.service.js';
import { TctUploadController } from '../modules/tct/tct-upload.controller.js';
import { TctUploadService } from '../modules/tct/tct-upload.service.js';
import { TctWorkflowController } from '../modules/tct/tct-workflow.controller.js';
import { TctWorkflowService } from '../modules/tct/tct-workflow.service.js';
import { GateProjectsController } from '../modules/gate/gate-projects.controller.js';
import { GateProjectsService } from '../modules/gate/gate-projects.service.js';
import { TraceabilityController } from '../modules/traceability/traceability.controller.js';

/** Only imported by the opt-in SQLite runtime. Existing services inject the PG
 * token; alias it to the actual ORM manager. Dialect-specific operations may
 * still fail until ported; never fall back to PostgreSQL.
 */
@Global()
@Module({
  controllers: [SqliteDevLoginController, TraceabilityController, GateProjectsController, TctCommentaryController, TctDomainReportController, TctUploadController, TctWorkflowController],
  providers: [GateProjectsService, TctCommentaryService, TctDomainReportService, TctUploadService, TctWorkflowService, { provide: PostgreSqlEntityManager, useExisting: CoreEntityManager }],
  exports: [PostgreSqlEntityManager],
})
export class SqliteDevModule {}
