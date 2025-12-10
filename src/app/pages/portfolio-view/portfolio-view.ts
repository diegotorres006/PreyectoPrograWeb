import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Firestore, doc, docData } from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth'; 
import { FormsModule } from '@angular/forms'; // <--- Importante para el formulario
// 👇 Importa tu servicio y modelo
import { AdvisoryService } from '../../services/advisory.service'; 
import { Advisory } from '../../models/advisory.interface';

@Component({
  selector: 'app-portfolio-view',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule], // <--- Agrega FormsModule
  templateUrl: './portfolio-view.html',
})
export class PortfolioViewComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private firestore = inject(Firestore);
  public auth = inject(Auth); 
  private advisoryService = inject(AdvisoryService); // <--- Inyectar servicio

  programmer: any = null;
  academicProjects: any[] = [];
  workProjects: any[] = [];
  isLoading: boolean = true;
  isOwner: boolean = false; 

  // 👇 Variables para el Modal de Agendamiento
  isModalOpen: boolean = false;
  selectedSchedule: any = null; // Para guardar el horario que elija el estudiante
  studentComment: string = '';

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadProgrammerData(id);
    }
  }

  loadProgrammerData(id: string) {
    const docRef = doc(this.firestore, 'programmers', id);
    docData(docRef).subscribe({
      next: (data: any) => {
        if (data) {
          this.programmer = { id, ...data }; // Asegurar que tenemos el ID
          const projects = data.projects || [];
          this.academicProjects = projects.filter((p: any) => p.category === 'Académico');
          this.workProjects = projects.filter((p: any) => p.category === 'Laboral');

          const currentUserEmail = this.auth.currentUser?.email;
          if (currentUserEmail && data.contact?.email === currentUserEmail) {
            this.isOwner = true;
          }
        }
        this.isLoading = false;
      },
      error: (err) => { console.error(err); this.isLoading = false; }
    });
  }

  // 👇 Lógica para abrir modal y agendar
  openBookingModal(scheduleItem: any) {
    if (!this.auth.currentUser) {
      alert('Debes iniciar sesión para agendar.');
      return;
    }
    this.selectedSchedule = scheduleItem;
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
    this.studentComment = '';
    this.selectedSchedule = null;
  }

  async submitAdvisory() {
    if (!this.studentComment || !this.selectedSchedule) {
      alert('Por favor agrega un motivo para la asesoría.');
      return;
    }

    const advisoryData: Advisory = {
      programmerId: this.programmer.id,
      programmerName: this.programmer.name,
      studentEmail: this.auth.currentUser?.email || 'Anonimo',
      date: this.selectedSchedule.day, // Ojo: Aquí deberías manejar fechas reales, pero por prototipo el día basta
      time: `${this.selectedSchedule.start} - ${this.selectedSchedule.end}`,
      topic: this.studentComment,
      status: 'Pendiente',
      studentName: this.auth.currentUser?.displayName || 'Estudiante'
    };

    try {
      await this.advisoryService.requestAdvisory(advisoryData);
      alert('✅ Solicitud enviada correctamente. El programador te responderá pronto.');
      this.closeModal();
    } catch (error) {
      console.error(error);
      alert('Error al enviar solicitud.');
    }
  }
}