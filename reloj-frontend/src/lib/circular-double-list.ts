// Clase Nodo para la Lista Circular Doble
class Node<T> {
  data: T
  next: Node<T> | null
  prev: Node<T> | null

  constructor(data: T) {
    this.data = data
    this.next = null
    this.prev = null
  }
}

// Implementación de Lista Circular Doble
export class CircularDoubleList<T> {
  private head: Node<T> | null
  private size: number

  constructor() {
    this.head = null
    this.size = 0
  }

  // Insertar al final de la lista
  append(data: T): void {
    const newNode = new Node(data)

    if (!this.head) {
      // Primer nodo - se apunta a sí mismo
      this.head = newNode
      newNode.next = newNode
      newNode.prev = newNode
    } else {
      // Obtener el último nodo
      const tail = this.head.prev!
      
      // Insertar el nuevo nodo entre tail y head
      newNode.next = this.head
      newNode.prev = tail
      tail.next = newNode
      this.head.prev = newNode
    }
    
    this.size++
  }

  // Insertar al inicio de la lista
  prepend(data: T): void {
    const newNode = new Node(data)

    if (!this.head) {
      this.head = newNode
      newNode.next = newNode
      newNode.prev = newNode
    } else {
      const tail = this.head.prev!
      
      newNode.next = this.head
      newNode.prev = tail
      tail.next = newNode
      this.head.prev = newNode
      this.head = newNode // Actualizar head
    }
    
    this.size++
  }

  // Eliminar nodo por valor
  remove(data: T): boolean {
    if (!this.head) return false

    let current = this.head
    
    do {
      if (current.data === data) {
        if (this.size === 1) {
          // Único nodo
          this.head = null
        } else {
          // Reconectar nodos adyacentes
          current.prev!.next = current.next
          current.next!.prev = current.prev
          
          // Si eliminamos el head, actualizar
          if (current === this.head) {
            this.head = current.next
          }
        }
        
        this.size--
        return true
      }
      current = current.next!
    } while (current !== this.head)

    return false
  }

  // Obtener elemento por índice
  get(index: number): T | null {
    if (index < 0 || index >= this.size || !this.head) return null

    let current = this.head
    for (let i = 0; i < index; i++) {
      current = current.next!
    }
    
    return current.data
  }

  // Buscar elemento
  find(data: T): number {
    if (!this.head) return -1

    let current = this.head
    let index = 0
    
    do {
      if (current.data === data) return index
      current = current.next!
      index++
    } while (current !== this.head)

    return -1
  }

  // Obtener siguiente elemento (navegación circular)
  getNext(currentData: T): T | null {
    if (!this.head) return null

    let current = this.head
    
    do {
      if (current.data === currentData) {
        return current.next!.data
      }
      current = current.next!
    } while (current !== this.head)

    return null
  }

  // Obtener elemento anterior (navegación circular)
  getPrev(currentData: T): T | null {
    if (!this.head) return null

    let current = this.head
    
    do {
      if (current.data === currentData) {
        return current.prev!.data
      }
      current = current.next!
    } while (current !== this.head)

    return null
  }

  // Convertir a array para visualización
  toArray(): T[] {
    const result: T[] = []
    if (!this.head) return result

    let current = this.head
    do {
      result.push(current.data)
      current = current.next!
    } while (current !== this.head)

    return result
  }

  // Obtener tamaño
  getSize(): number {
    return this.size
  }

  // Verificar si está vacía
  isEmpty(): boolean {
    return this.size === 0
  }

  // Limpiar la lista
  clear(): void {
    this.head = null
    this.size = 0
  }

  // Recorrer hacia adelante con callback
  forwardTraversal(callback: (data: T, index: number) => void): void {
    if (!this.head) return

    let current = this.head
    let index = 0
    
    do {
      callback(current.data, index)
      current = current.next!
      index++
    } while (current !== this.head)
  }

  // Recorrer hacia atrás con callback
  backwardTraversal(callback: (data: T, index: number) => void): void {
    if (!this.head) return

    let current = this.head.prev! // Empezar desde el último
    let index = this.size - 1
    
    do {
      callback(current.data, index)
      current = current.prev!
      index--
    } while (current !== this.head.prev)
  }
}

// Ejemplo de uso específico para el reloj - Navegación circular de zonas horarias
interface TimeZone {
  id: string
  city: string
  offset: number
}

export class TimeZoneNavigator {
  private timezones: CircularDoubleList<TimeZone>
  private currentTimezone: TimeZone | null

  constructor() {
    this.timezones = new CircularDoubleList<TimeZone>()
    this.currentTimezone = null
  }

  addTimezone(timezone: TimeZone): void {
    this.timezones.append(timezone)
    if (!this.currentTimezone) {
      this.currentTimezone = timezone
    }
  }

  removeTimezone(timezoneId: string): boolean {
    const timezones = this.timezones.toArray()
    const timezone = timezones.find(tz => tz.id === timezoneId)
    
    if (timezone) {
      const removed = this.timezones.remove(timezone)
      
      if (removed && this.currentTimezone?.id === timezoneId) {
        // Si eliminamos la zona actual, moverse a la siguiente
        const nextTimezone = this.getNext()
        this.currentTimezone = nextTimezone
      }
      
      return removed
    }
    
    return false
  }

  getNext(): TimeZone | null {
    if (!this.currentTimezone) return null
    
    const nextData = this.timezones.getNext(this.currentTimezone)
    if (nextData) {
      this.currentTimezone = nextData
    }
    
    return this.currentTimezone
  }

  getPrevious(): TimeZone | null {
    if (!this.currentTimezone) return null
    
    const prevData = this.timezones.getPrev(this.currentTimezone)
    if (prevData) {
      this.currentTimezone = prevData
    }
    
    return this.currentTimezone
  }

  getCurrent(): TimeZone | null {
    return this.currentTimezone
  }

  getAllTimezones(): TimeZone[] {
    return this.timezones.toArray()
  }

  getSize(): number {
    return this.timezones.getSize()
  }
}