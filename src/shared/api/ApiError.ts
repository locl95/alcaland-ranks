export class ApiError extends Error {
  statusCode: number;
  code?: string;
  detail?: string;

  constructor(statusCode: number, message?: string, code?: string, detail?: string) {
    super(message);
    Object.setPrototypeOf(this, ApiError.prototype);
    this.statusCode = statusCode;
    this.code = code;
    this.detail = detail;
  }

  print() {
    return {
      name: this.name,
      statusCode: this.statusCode,
    };
  }
}
