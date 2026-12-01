import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TransacaoService } from '../transacao.service'; 

@Component({
  selector: 'app-transacao-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './transacao-list.html',
  styleUrl: './transacao-list.css'
})
export class TransacaoList implements OnInit {
  transacoes: any[] = [];

  constructor(private transacaoService: TransacaoService) {}

  ngOnInit(): void {
    this.carregarTransacoes();
  }

  carregarTransacoes() {
    console.log('Buscando transações...'); // Log para debug
    this.transacaoService.listar().subscribe({
      next: (dados: any) => { 
        console.log('Dados recebidos do backend:', dados); // Log para ver o que chegou
        this.transacoes = dados;
      },
      error: (erro: any) => { 
        console.error('Erro ao buscar transações:', erro); 
        alert('Erro ao conectar com o servidor. Verifique se o backend está rodando.');
      }
    });
  }

  deletar(id: string) {
    if(confirm('Tem certeza que deseja excluir esta transação?')) {
      this.transacaoService.deletar(id).subscribe(() => {
        this.carregarTransacoes(); 
      });
    }
  }
}