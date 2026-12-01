import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TransacaoService } from '../transacao.service';

@Component({
  selector: 'app-transacao-form',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './transacao-form.html',
  styleUrl: './transacao-form.css'
})
export class TransacaoForm {
  // Avisa o componente pai que salvou
  @Output() transacaoSalva = new EventEmitter<void>();

  novaTransacao = {
    descricao: '',
    valor: null,
    tipo: 'despesa',
    categoria: ''
  };

  constructor(private transacaoService: TransacaoService) {}

  salvar() {
    if (this.novaTransacao.descricao && this.novaTransacao.valor !== null && this.novaTransacao.categoria) {
      this.transacaoService.criar(this.novaTransacao).subscribe({
        next: () => {
          alert('Transação cadastrada com sucesso!');
          // Limpa o formulário
          this.novaTransacao = { descricao: '', valor: null, tipo: 'despesa', categoria: '' }; 
          // Avisa a lista para atualizar (não recarrega a página)
          this.transacaoSalva.emit(); 
        },
        error: (erro) => {
          console.error('Erro ao salvar', erro);
          alert('Erro ao cadastrar a transação.');
        }
      });
    } else {
      alert('Preencha todos os campos corretamente.');
    }
  }
}