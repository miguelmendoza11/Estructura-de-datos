class Node:
    def __init__(self, data):
        self.data = data
        self.next = None
        self.prev = None

class CircularDoubleList:
    def __init__(self):
        self.head = None
        self.size = 0
    
    def append(self, data):
        """Insertar al final de la lista"""
        new_node = Node(data)
        
        if not self.head:
            # Primer nodo - se apunta a sí mismo
            self.head = new_node
            new_node.next = new_node
            new_node.prev = new_node
        else:
            # Obtener el último nodo
            tail = self.head.prev
            
            # Insertar el nuevo nodo entre tail y head
            new_node.next = self.head
            new_node.prev = tail
            tail.next = new_node
            self.head.prev = new_node
        
        self.size += 1
        return True
    
    def remove(self, data):
        """Eliminar nodo por valor"""
        if not self.head:
            return False
        
        current = self.head
        
        while True:
            if current.data == data:
                if self.size == 1:
                    self.head = None
                else:
                    current.prev.next = current.next
                    current.next.prev = current.prev
                    
                    if current == self.head:
                        self.head = current.next
                
                self.size -= 1
                return True
            
            current = current.next
            if current == self.head:
                break
        
        return False
    
    def find(self, key, value):
        """Buscar elemento por clave-valor"""
        if not self.head:
            return None
        
        current = self.head
        while True:
            if current.data.get(key) == value:
                return current.data
            current = current.next
            if current == self.head:
                break
        
        return None
    
    def get_next(self, current_data):
        """Obtener siguiente elemento (navegación circular)"""
        if not self.head:
            return None
        
        current = self.head
        while True:
            if current.data == current_data:
                return current.next.data
            current = current.next
            if current == self.head:
                break
        
        return None
    
    def get_prev(self, current_data):
        """Obtener elemento anterior (navegación circular)"""
        if not self.head:
            return None
        
        current = self.head
        while True:
            if current.data == current_data:
                return current.prev.data
            current = current.next
            if current == self.head:
                break
        
        return None
    
    def to_list(self):
        """Convertir a lista para serialización JSON"""
        result = []
        if not self.head:
            return result
        
        current = self.head
        while True:
            result.append(current.data)
            current = current.next
            if current == self.head:
                break
        
        return result
    
    def get_size(self):
        return self.size
    
    def is_empty(self):
        return self.size == 0