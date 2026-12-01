import { Component, OnInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TransacaoService } from './transacao.service';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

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
          this.atualizarGrafico();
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
      this.atualizarGrafico();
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

  atualizarGrafico() {
    if (!this.graficoCanvas) return;

    const despesas = this.transacoes.filter(t => t.tipo === 'despesa');
    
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
            '#f06292',
            '#f8bbd0',
            '#ce93d8',
            '#f48fb1',
            '#e1bee7',
            '#ec407a'
          ],
        
          borderWidth: 3,
          borderColor: '#ffffff',
          borderRadius: 10,
          spacing: 5,
          hoverOffset: 10
        }]
      },
      options: {
        responsive: true,
        cutout: '60%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              font: { family: 'Poppins', size: 12 },
              color: '#c2185b',
              usePointStyle: true,
              pointStyle: 'circle',
              padding: 20
            } 
          }
        }
      }
    });
}
}
