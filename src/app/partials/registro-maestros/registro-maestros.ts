import { Component, inject, Input, OnInit } from '@angular/core';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { Location } from '@angular/common';
import { MaestrosService } from '../../services/maestros-service';
import { DatosMaestro } from '../../interfaces/usuarios.interfaces';

@Component({
  selector: 'app-registro-maestros',
  imports: [
    ...SHARED_IMPORTS
  ],
  templateUrl: './registro-maestros.html',
  styleUrl: './registro-maestros.scss',
})
export class RegistroMaestros implements OnInit {

  @Input() rol: string = '';
  @Input() datos_user: DatosMaestro = {} as DatosMaestro;

  private location = inject(Location);
  private maestrosService = inject(MaestrosService);

  public maestro: DatosMaestro = {} as DatosMaestro;
  public errors: any = {};
  public editar: boolean = false;
  public idUser: number = 0;

  constructor() { }

  ngOnInit(): void {
    this.maestro = this.maestrosService.esquemaMaestro();
    console.log('Datos del maestro:', this.maestro);
  }

  public abrirCalendario(event: MouseEvent): void {
    const input = event.currentTarget as HTMLInputElement;

    if (typeof input.showPicker === 'function') {
      input.showPicker();
    }
  }

  public regresar(): void {
    this.location.back();
  }

  public registrar(): void {
    this.errors = {};
    this.errors = this.maestrosService.validarMaestro(this.maestro);
    console.log('Errores de validación:', this.errors);

    if (Object.keys(this.errors).length > 0) {
      return;
    }

    // TODO backend
  }

  public actualizar(): void {

  }

  public soloLetras(event: KeyboardEvent): void {
    const caracter = event.key;

    if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]$/.test(caracter)) {
      event.preventDefault();
    }
  }
}
