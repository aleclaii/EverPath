// Lusophone: Portugal, Brazil, Angola, Mozambique, Cabo Verde, Guinea-Bissau, São Tomé and Príncipe
// and Timor-Leste. Children inherit the father's family name.
import type {NamingRegion} from './types.ts'

export const lusophone: NamingRegion = {
  id: 'lusophone',
  label: 'Lusophone',
  place: 'the Portuguese-speaking world',
  order: 'given-first',
  surnames: 'inherited',
  male: ['João', 'Pedro', 'Lucas', 'Gabriel', 'Miguel', 'Rafael', 'Tiago', 'Rodrigo', 'Gonçalo', 'Diogo', 'Bruno', 'André', 'Ricardo', 'Paulo', 'Carlos', 'Fernando', 'Luís', 'António', 'Francisco', 'Manuel', 'Vítor', 'Henrique', 'Matheus', 'Gustavo', 'Leonardo', 'Felipe', 'Vinícius', 'Thiago', 'Caio', 'Arthur', 'Davi', 'Bernardo', 'Heitor', 'Duarte', 'Nuno'],
  female: ['Maria', 'Ana', 'Beatriz', 'Mariana', 'Inês', 'Leonor', 'Carolina', 'Matilde', 'Sofia', 'Joana', 'Catarina', 'Rita', 'Francisca', 'Margarida', 'Teresa', 'Luísa', 'Juliana', 'Larissa', 'Camila', 'Fernanda', 'Gabriela', 'Letícia', 'Isabela', 'Manuela', 'Alice', 'Helena', 'Valentina', 'Laura', 'Lívia', 'Yasmin', 'Raquel', 'Patrícia', 'Cláudia', 'Lúcia', 'Graça'],
  family: ['Silva', 'Santos', 'Ferreira', 'Pereira', 'Oliveira', 'Costa', 'Rodrigues', 'Martins', 'Jesus', 'Sousa', 'Fernandes', 'Gonçalves', 'Gomes', 'Lopes', 'Marques', 'Alves', 'Almeida', 'Ribeiro', 'Pinto', 'Carvalho', 'Teixeira', 'Moreira', 'Correia', 'Mendes', 'Nunes', 'Soares', 'Vieira', 'Monteiro', 'Cardoso', 'Rocha', 'Neves', 'Coelho', 'Cruz', 'Cunha', 'Pires', 'Ramos', 'Reis', 'Simões', 'Antunes', 'Matos', 'Fonseca', 'Machado', 'Araújo', 'Barbosa', 'Tavares', 'Lima', 'Batista', 'Freitas', 'Barros', 'Moura'],
  flavor: {
    festivals: ['Carnival in Rio', 'the Festa de São João', 'the Santos Populares', 'Festa Junina', 'the Parintins Folklore Festival', 'Gramado Christmas Lights'],
    foods: ['feijoada', 'pastéis de nata', 'bacalhau', 'pão de queijo', 'moqueca', 'cachupa', 'muamba de galinha', 'brigadeiros'],
    sports: ['football', 'futsal', 'beach volleyball', 'capoeira', 'surfing', 'roller hockey'],
    holidays: ['Carnival', 'Freedom Day', 'Tiradentes Day', 'Independence Day', 'Portugal Day'],
    landmarks: ['Christ the Redeemer', 'the Belém Tower', 'Sugarloaf Mountain', 'the Iguaçu Falls', 'the Douro Valley', 'the Ilha de Moçambique fortress'],
    disasters: ['floods', 'drought', 'wildfire', 'storm'],
  },
}
