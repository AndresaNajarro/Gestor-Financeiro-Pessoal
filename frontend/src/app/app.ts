import { Component, OnInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TransacaoService } from './transacao.service';
import { Chart, registerables } from 'chart.js'; // Importando o Chart.js

Chart.register(...registerables); // Registrando os componentes do gráfico

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  transacoes: any[] = [];
  
  novaTransacao = {
    descricao: '',
    valor: null,
    tipo: 'despesa',
    categoria: ''
  };

  // Referência para o canvas do HTML onde o gráfico vai ser desenhado
  @ViewChild('graficoCanvas') graficoCanvas!: ElementRef;
  meuGrafico: any;

  constructor(private transacaoService: TransacaoService) {}

  ngOnInit(): void {
    this.carregarTransacoes();
  }

  carregarTransacoes() {
    this.transacaoService.listar().subscribe({
      next: (dados: any) => {
        this.transacoes = dados;
        // Depois de carregar os dados, atualiza o gráfico
        setTimeout(() => this.atualizarGrafico(), 100); 
      },
      error: (erro: any) => console.error('Erro ao buscar', erro)
    });
  }

  salvar() {
    if (this.novaTransacao.descricao && this.novaTransacao.valor !== null && this.novaTransacao.categoria) {
      this.transacaoService.criar(this.novaTransacao).subscribe({
        next: (resposta: any) => {
          this.transacoes.unshift(resposta);
          this.novaTransacao = { descricao: '', valor: null, tipo: 'despesa', categoria: '' };
          this.atualizarGrafico(); // Atualiza o gráfico ao salvar
        },
        error: (erro) => alert('Erro ao salvar')
      });
    } else {
      alert('Preencha todos os campos!');
    }
  }

  deletar(id: string) {
    this.transacaoService.deletar(id).subscribe(() => {
      this.transacoes = this.transacoes.filter(t => t._id !== id);
      this.atualizarGrafico(); // Atualiza o gráfico ao deletar
    });
  }

  trackById(index: number, item: any): string {
    return item._id;
  }

  calcularSaldo(): number {
    let saldo = 0;
    this.transacoes.forEach(t => {
      if (t.tipo === 'receita') saldo += t.valor;
      else saldo -= t.valor;
    });
    return saldo;
  }

  // Função que desenha o gráfico
  atualizarGrafico() {
    if (!this.graficoCanvas) return;

    // Agrupa os valores por Categoria (Despesas apenas)
    const despesas = this.transacoes.filter(t => t.tipo === 'despesa');
    
    // Lógica para somar os valores por categoria
    const categorias: { [key: string]: number } = {};
    despesas.forEach(t => {
      if (categorias[t.categoria]) {
        categorias[t.categoria] += t.valor;
      } else {
        categorias[t.categoria] = t.valor;
      }
    });

    const labels = Object.keys(categorias);
    const data = Object.values(categorias);

    // Se já existia um gráfico, destrói ele antes de criar um novo para não sobrepor
    if (this.meuGrafico) {
      this.meuGrafico.destroy();
    }

    this.meuGrafico = new Chart(this.graficoCanvas.nativeElement, {
      type: 'doughnut', 
      data: {
        labels: labels,
        datasets: [{
          data: data,
          backgroundColor: [
            '#f06292', // Rosa chiclete
            '#f8bbd0', // Rosa bebê
            '#ce93d8', // Lilás
            '#f48fb1', // Rosa pastel
            '#e1bee7', // Lilás bem clarinho
            '#ec407a'  // Rosa escuro
          ],
          // A MÁGICA ACONTECE AQUI:
          borderWidth: 3,          // Cria um espaço entre as fatias
          borderColor: '#ffffff',  // A cor desse espaço é branca (efeito de separação)
          borderRadius: 10,        // Deixa as pontas das fatias arredondadas (super fofo!)
          spacing: 5,              // Dá um espacinho extra entre as fatias
          hoverOffset: 10          // Quando passa o mouse, a fatia "salta" um pouquinho
        }]
      },
      options: {
        responsive: true,
        cutout: '60%', // Define a grossura da rosca (60% é um bom equilíbrio)
        plugins: {
          legend: { 
            position: 'bottom', 
            labels: { 
              font: { family: 'Poppins', size: 12 },
              color: '#c2185b', 
              usePointStyle: true,
              pointStyle: 'circle', // A legenda fica com bolinhas redondas
              padding: 20
            } 
          }
        }
      }
    });
}
}
