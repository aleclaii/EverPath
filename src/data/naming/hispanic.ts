// Hispanic: Spain, Mexico, Spanish-speaking Central and South America, Cuba, the Dominican Republic,
// Puerto Rico where present, and Equatorial Guinea. Children take the father's first family name,
// then the mother's first.
import type {NamingRegion} from './types.ts'

export const hispanic: NamingRegion = {
  id: 'hispanic',
  label: 'Hispanic',
  place: 'the Spanish-speaking world',
  order: 'given-first',
  surnames: 'double',
  male: ['Santiago', 'Mateo', 'Sebastián', 'Diego', 'Alejandro', 'Daniel', 'Javier', 'Carlos', 'Miguel', 'José', 'Luis', 'Juan', 'Pablo', 'Andrés', 'Manuel', 'Antonio', 'Francisco', 'Jorge', 'Fernando', 'Ricardo', 'Emilio', 'Gabriel', 'Martín', 'Nicolás', 'Tomás', 'Rafael', 'Joaquín', 'Hugo', 'Álvaro', 'Iker', 'Rodrigo', 'Eduardo', 'Gonzalo', 'Ignacio', 'Raúl'],
  female: ['Sofía', 'Valentina', 'Isabella', 'Camila', 'Lucía', 'María', 'Martina', 'Paula', 'Daniela', 'Gabriela', 'Ana', 'Carmen', 'Elena', 'Julia', 'Sara', 'Valeria', 'Ximena', 'Mariana', 'Fernanda', 'Victoria', 'Renata', 'Natalia', 'Andrea', 'Claudia', 'Alba', 'Adriana', 'Paola', 'Rocío', 'Lorena', 'Beatriz', 'Pilar', 'Inés', 'Guadalupe', 'Catalina', 'Antonella'],
  family: ['García', 'Rodríguez', 'González', 'Fernández', 'López', 'Martínez', 'Sánchez', 'Pérez', 'Gómez', 'Martín', 'Jiménez', 'Ruiz', 'Hernández', 'Díaz', 'Moreno', 'Muñoz', 'Álvarez', 'Romero', 'Alonso', 'Gutiérrez', 'Navarro', 'Torres', 'Domínguez', 'Vázquez', 'Ramos', 'Gil', 'Ramírez', 'Serrano', 'Blanco', 'Molina', 'Morales', 'Suárez', 'Ortega', 'Delgado', 'Castro', 'Ortiz', 'Rubio', 'Marín', 'Sanz', 'Núñez', 'Iglesias', 'Medina', 'Castillo', 'Flores', 'Vargas', 'Reyes', 'Herrera', 'Mendoza', 'Rojas', 'Aguilar'],
  flavor: {
    festivals: ['the Day of the Dead', 'La Tomatina', 'the Feria de Abril', 'Inti Raymi', 'the Barranquilla Carnival', 'Las Fallas'],
    foods: ['tacos al pastor', 'paella', 'empanadas', 'arepas', 'ceviche', 'churros', 'tamales', 'asado'],
    sports: ['football', 'baseball', 'boxing', 'basketball', 'cycling', 'padel'],
    holidays: ['Independence Day', 'Three Kings Day', 'Holy Week', 'the Day of the Dead', 'Hispanic Heritage Day'],
    landmarks: ['Machu Picchu', 'the Sagrada Família', 'Chichén Itzá', 'the Iguazú Falls', 'the Alhambra', 'the Salar de Uyuni'],
    disasters: ['earthquake', 'floods', 'storm', 'drought', 'wildfire', 'heatwave'],
  },
}
