export class ErroIA extends Error {
  status: number;

  constructor(mensagem: string, status: number) {
    super(mensagem);
    this.name = 'ErroIA';
    this.status = status;
  }
}
