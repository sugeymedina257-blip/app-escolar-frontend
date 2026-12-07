import { Injectable, inject } from '@angular/core';
import { RegistroAlumno, ErroresFormulario, AlumnoApi } from '../interfaces/usuarios.interfaces';
import { ValidatorService } from './tools/validator-service';
import { ErrorsService } from './tools/errors-service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from './auth-service';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AlumnosService {

  private validatorService = inject(ValidatorService);
  private errorsService = inject(ErrorsService);
  private http = inject(HttpClient);
  private authService = inject(AuthService);

  private getAuthHeaders(): HttpHeaders {
    const token = this.authService.getSessionToken();

    return token
      ? new HttpHeaders({
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        })
      : new HttpHeaders({
          'Content-Type': 'application/json'
        });
  }

  // Inicializar los campos del alumno
  public esquemaAlumno(): RegistroAlumno {
    return {
      rol: 'alumno',
      matricula: '',
      first_name: '',
      last_name: '',
      email: '',
      password: '',
      confirmar_password: '',
      fecha_nacimiento: null,
      curp: '',
      rfc: '',
      edad: null,
      telefono: '',
      ocupacion: ''
    };
  }

  // Método para validar los datos del alumno
  public validarAlumno(data: RegistroAlumno, editar: boolean = false): ErroresFormulario {
    let error: ErroresFormulario = {};

    // Validar matrícula: exactamente 9 dígitos
    if (!this.validatorService.required(data.matricula)) {
      error.matricula = this.errorsService.required;
    } else if (!/^[0-9]{9}$/.test(String(data.matricula))) {
      error.matricula = 'La matrícula debe contener exactamente 9 dígitos';
    }

    // Validar nombre
    if (!this.validatorService.required(data.first_name)) {
      error.first_name = this.errorsService.required;
    } else if (!this.validatorService.words(data.first_name)) {
      error.first_name = this.errorsService.generic;
    }

    // Validar apellidos
    if (!this.validatorService.required(data.last_name)) {
      error.last_name = this.errorsService.required;
    } else if (!this.validatorService.words(data.last_name)) {
      error.last_name = this.errorsService.generic;
    }

    // Validar correo electrónico
    if (!this.validatorService.required(data.email)) {
      error.email = this.errorsService.required;
    } else if (!this.validatorService.max(data.email, 40)) {
      error.email = this.errorsService.max(40);
    } else if (!this.validatorService.email(data.email)) {
      error.email = this.errorsService.email;
    }

    // Validar contraseña solamente al registrar
    if (!editar) {
      if (!this.validatorService.required(data.password)) {
        error.password = this.errorsService.required;
      } else if (data.password.length < 8) {
        error.password = 'La contraseña debe tener al menos 8 caracteres';
      }

      // Validar confirmación de contraseña
      if (!this.validatorService.required(data.confirmar_password)) {
        error.confirmar_password = this.errorsService.required;
      } else if (data.password !== data.confirmar_password) {
        error.confirmar_password = 'Las contraseñas no coinciden';
      }
    }

    // Validar fecha de nacimiento
    if (!this.validatorService.required(data.fecha_nacimiento)) {
      error.fecha_nacimiento = this.errorsService.required;
    } else if (!this.validatorService.date(data.fecha_nacimiento)) {
      error.fecha_nacimiento = this.errorsService.betweenDate;
    }

    // Validar CURP: 18 caracteres y estructura
    const curpRegex = /^[A-Z][AEIOU][A-Z]{2}[0-9]{2}(0[1-9]|1[0-2])(0[1-9]|[12][0-9]|3[01])[HM](?:AS|BC|BS|CC|CL|CM|CS|CH|DF|DG|GT|GR|HG|JC|MC|MN|MS|NT|NL|OC|PL|QT|QR|SP|SL|SR|TC|TS|TL|VZ|YN|ZS|NE)[B-DF-HJ-NP-TV-Z]{3}[A-Z0-9][0-9]$/i;

    if (!this.validatorService.required(data.curp)) {
      error.curp = this.errorsService.required;
    } else if (!curpRegex.test(data.curp)) {
      error.curp = 'La CURP no tiene un formato válido';
    }

    // Validar RFC: 12 o 13 caracteres y estructura
    const rfcRegex = /^[A-ZÑ&]{3,4}[0-9]{6}[A-Z0-9]{3}$/i;

    if (!this.validatorService.required(data.rfc)) {
      error.rfc = this.errorsService.required;
    } else if (!rfcRegex.test(data.rfc)) {
      error.rfc = 'El RFC debe tener un formato válido de 12 o 13 caracteres';
    }

    // Validar edad: número entero entre 1 y 100
    if (!this.validatorService.required(data.edad)) {
      error.edad = this.errorsService.required;
    } else if (
      !/^[0-9]+$/.test(String(data.edad)) ||
      Number(data.edad) < 1 ||
      Number(data.edad) > 100
    ) {
      error.edad = 'La edad debe ser un número entero entre 1 y 100';
    }

    // Validar teléfono: exactamente 10 dígitos
    if (!this.validatorService.required(data.telefono)) {
      error.telefono = this.errorsService.required;
    } else if (!this.validatorService.phone(data.telefono)) {
      error.telefono = 'El teléfono debe contener exactamente 10 dígitos numéricos';
    }

    // Validar ocupación
    if (!this.validatorService.required(data.ocupacion)) {
      error.ocupacion = this.errorsService.required;
    } else if (!this.validatorService.words(data.ocupacion)) {
      error.ocupacion = this.errorsService.generic;
    }

    return error;
  }

  // Método para registrar un nuevo alumno en el backend
  public registrarAlumno(data: any): Observable<any> {
    return this.http.post<any>(
      `${environment.url_api}/alumnos/`,
      data,
      { headers: this.getAuthHeaders() }
    );
  }

  // Método para obtener la lista de alumnos registrados
  public obtenerListaAlumnos(): Observable<AlumnoApi[]> {
    return this.http.get<AlumnoApi[]>(
      `${environment.url_api}/lista-alumnos/`,
      { headers: this.getAuthHeaders() }
    );
  }

    // Método para obtener un alumno por su ID
  public obtenerAlumnoPorID(id: number): Observable<AlumnoApi> {
    return this.http.get<AlumnoApi>(
      `${environment.url_api}/alumnos/?id=${id}`,
      { headers: this.getAuthHeaders() }
    );
  }

  // Método para convertir los datos del alumno al formulario
  public alumnoAFormulario(alumno: AlumnoApi): RegistroAlumno {
    return {
      ...this.esquemaAlumno(),
      matricula: alumno.matricula,
      first_name: alumno.user.first_name,
      last_name: alumno.user.last_name,
      email: alumno.user.email,
      fecha_nacimiento: alumno.fecha_nacimiento
        ? new Date(`${alumno.fecha_nacimiento}T00:00:00`)
        : null,
      curp: alumno.curp,
      rfc: alumno.rfc,
      edad: alumno.edad,
      telefono: alumno.telefono,
      ocupacion: alumno.ocupacion
    };
  }

  // Método para actualizar los datos de un alumno
  public actualizarAlumno(data: any): Observable<any> {
    return this.http.put<any>(
      `${environment.url_api}/alumnos/`,
      data,
      { headers: this.getAuthHeaders() }
    );
  }

  // Método para eliminar un alumno
  public eliminarAlumno(id: number): Observable<any> {
    return this.http.delete<any>(
      `${environment.url_api}/alumnos/?id=${id}`,
      { headers: this.getAuthHeaders() }
    );
  }
}
