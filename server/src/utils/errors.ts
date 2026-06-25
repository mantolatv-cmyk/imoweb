// =============================================================================
// ImoWeb — Error Utilities
// Classes de erro padronizadas para respostas consistentes da API.
// =============================================================================

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode = 500, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export class NotFoundError extends AppError {
  constructor(resource = 'Recurso') {
    super(`${resource} não encontrado(a).`, 404);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Não autorizado. Faça login para continuar.') {
    super(message, 401);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Acesso negado. Você não tem permissão para esta ação.') {
    super(message, 403);
  }
}

export class BadRequestError extends AppError {
  constructor(message = 'Requisição inválida.') {
    super(message, 400);
  }
}

export class ConflictError extends AppError {
  constructor(message = 'Conflito: o recurso já existe.') {
    super(message, 409);
  }
}
