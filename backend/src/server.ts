import app from './app';
import { env } from './config/env';
import { Logger } from './utils/logger';

const PORT = env.PORT;

const server = app.listen(PORT, () => {
  Logger.info(`🚀 Smart Campus Transport Backend running on port ${PORT}`);
  Logger.info(`Environment: ${env.NODE_ENV}`);
  Logger.info(`API Base Path: http://localhost:${PORT}${env.API_PREFIX}`);
});

process.on('unhandledRejection', (reason: any) => {
  Logger.error('Unhandled Promise Rejection', { reason: reason?.message || reason });
});

process.on('uncaughtException', (error: Error) => {
  Logger.error('Uncaught Exception', { error: error.message, stack: error.stack });
  process.exit(1);
});

export default server;
