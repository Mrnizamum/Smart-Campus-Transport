export class Logger {
  public static info(message: string, meta?: Record<string, any>) {
    const timestamp = new Date().toISOString();
    console.log(JSON.stringify({ level: 'INFO', timestamp, message, ...meta }));
  }

  public static warn(message: string, meta?: Record<string, any>) {
    const timestamp = new Date().toISOString();
    console.warn(JSON.stringify({ level: 'WARN', timestamp, message, ...meta }));
  }

  public static error(message: string, meta?: Record<string, any>) {
    const timestamp = new Date().toISOString();
    console.error(JSON.stringify({ level: 'ERROR', timestamp, message, ...meta }));
  }

  public static debug(message: string, meta?: Record<string, any>) {
    if (process.env.NODE_ENV === 'development') {
      const timestamp = new Date().toISOString();
      console.log(JSON.stringify({ level: 'DEBUG', timestamp, message, ...meta }));
    }
  }
}
