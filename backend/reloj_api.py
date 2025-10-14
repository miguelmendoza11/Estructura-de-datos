from flask import Flask, jsonify, request
from flask_cors import CORS
from datetime import datetime
from circular_double_list import CircularDoubleList

app = Flask(__name__)
CORS(app)

# Instancia global de la lista circular para las zonas horarias
timezone_list = CircularDoubleList()
current_timezone = None

# Inicializar con ciudades predefinidas
ciudades_iniciales = [
    {"id": "bogota", "city": "Bogotá", "country": "Colombia", "offset": -5},
    {"id": "newyork", "city": "Nueva York", "country": "Estados Unidos", "offset": -5},
    {"id": "london", "city": "Londres", "country": "Reino Unido", "offset": 0},
    {"id": "paris", "city": "París", "country": "Francia", "offset": 1},
    {"id": "tokyo", "city": "Tokio", "country": "Japón", "offset": 9},
    {"id": "sydney", "city": "Sydney", "country": "Australia", "offset": 11},
    {"id": "dubai", "city": "Dubai", "country": "Emiratos Árabes", "offset": 4},
    {"id": "saopaulo", "city": "São Paulo", "country": "Brasil", "offset": -3}
]

# Inicializar la lista circular con las ciudades
for ciudad in ciudades_iniciales:
    timezone_list.append(ciudad)

current_timezone = ciudades_iniciales[0]  # Empezar con Bogotá

@app.route('/api/tiempo', methods=['GET'])
def obtener_tiempo():
    """Endpoint original para obtener el tiempo actual"""
    ahora = datetime.now()
    
    return jsonify({
        'timestamp': ahora.timestamp(),
        'hora': ahora.strftime('%H:%M:%S'),
        'fecha': ahora.strftime('%Y-%m-%d'),
        'dia_semana': ahora.strftime('%A'),
        'mes': ahora.strftime('%B'),
        'ano': ahora.year,
        'formato_es': {
            'hora_12h': ahora.strftime('%I:%M:%S %p'),
            'hora_24h': ahora.strftime('%H:%M:%S'),
            'fecha_completa': ahora.strftime('%A, %d de %B de %Y')
        }
    })

@app.route('/api/timezones', methods=['GET'])
def obtener_zonas_horarias():
    """Obtener todas las zonas horarias de la lista circular"""
    return jsonify({
        'timezones': timezone_list.to_list(),
        'current': current_timezone,
        'size': timezone_list.get_size(),
        'structure_type': 'Lista Circular Doble',
        'is_circular': True
    })

@app.route('/api/timezones/next', methods=['POST'])
def siguiente_zona():
    """Navegar a la siguiente zona horaria (circular)"""
    global current_timezone
    
    if current_timezone:
        next_data = timezone_list.get_next(current_timezone)
        if next_data:
            current_timezone = next_data
    
    return jsonify({
        'current': current_timezone,
        'action': 'next',
        'total_zones': timezone_list.get_size()
    })

@app.route('/api/timezones/prev', methods=['POST'])
def anterior_zona():
    """Navegar a la zona horaria anterior (circular)"""
    global current_timezone
    
    if current_timezone:
        prev_data = timezone_list.get_prev(current_timezone)
        if prev_data:
            current_timezone = prev_data
    
    return jsonify({
        'current': current_timezone,
        'action': 'prev',
        'total_zones': timezone_list.get_size()
    })

@app.route('/api/timezones/add', methods=['POST'])
def agregar_zona():
    """Agregar nueva zona horaria a la lista"""
    data = request.get_json()
    
    # Validar datos requeridos
    required_fields = ['id', 'city', 'country', 'offset']
    if not all(field in data for field in required_fields):
        return jsonify({'error': 'Faltan campos requeridos'}), 400
    
    # Verificar si ya existe
    existing = timezone_list.find('id', data['id'])
    if existing:
        return jsonify({'error': 'La zona horaria ya existe'}), 400
    
    timezone_list.append(data)
    
    return jsonify({
        'message': 'Zona horaria agregada exitosamente',
        'size': timezone_list.get_size(),
        'added_zone': data
    })

@app.route('/api/timezones/remove', methods=['POST'])
def eliminar_zona():
    """Eliminar zona horaria de la lista"""
    data = request.get_json()
    zone_id = data.get('id')
    
    if not zone_id:
        return jsonify({'error': 'ID de zona requerido'}), 400
    
    # Buscar la zona a eliminar
    zone_to_remove = timezone_list.find('id', zone_id)
    if not zone_to_remove:
        return jsonify({'error': 'Zona horaria no encontrada'}), 404
    
    # No permitir eliminar si es la única zona
    if timezone_list.get_size() <= 1:
        return jsonify({'error': 'No se puede eliminar la única zona horaria'}), 400
    
    # Si eliminamos la zona actual, moverse a la siguiente
    global current_timezone
    if current_timezone and current_timezone.get('id') == zone_id:
        next_zone = timezone_list.get_next(current_timezone)
        current_timezone = next_zone if next_zone else timezone_list.to_list()[0]
    
    # Eliminar de la lista
    removed = timezone_list.remove(zone_to_remove)
    
    if removed:
        return jsonify({
            'message': 'Zona horaria eliminada',
            'size': timezone_list.get_size(),
            'current': current_timezone
        })
    else:
        return jsonify({'error': 'Error al eliminar la zona'}), 500

@app.route('/api/timezones/info', methods=['GET'])
def info_estructura():
    """Información sobre la estructura de datos"""
    return jsonify({
        'structure_name': 'Lista Circular Doble',
        'size': timezone_list.get_size(),
        'is_empty': timezone_list.is_empty(),
        'current_zone': current_timezone,
        'operations': {
            'insertion': 'O(1) - append',
            'deletion': 'O(n) - remove by value',
            'search': 'O(n) - find',
            'circular_navigation': 'O(n) - get_next/get_prev'
        },
        'features': [
            'Navegación circular bidireccional',
            'Inserción y eliminación dinámica',
            'Acceso directo al siguiente/anterior',
            'Estructura doblemente enlazada'
        ]
    })

@app.route('/api/health', methods=['GET'])
def health_check():
    """Endpoint para verificar que el servidor está funcionando"""
    return jsonify({
        'status': 'OK',
        'mensaje': 'API del reloj funcionando correctamente',
        'timestamp': datetime.now().isoformat(),
        'estructura_datos': 'Lista Circular Doble activa'
    })

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)