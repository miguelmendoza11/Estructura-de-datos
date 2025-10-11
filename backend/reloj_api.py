from flask import Flask, jsonify, request
from flask_cors import CORS
from datetime import datetime
import json

app = Flask(__name__)
CORS(app)  # Permitir requests desde el frontend React

@app.route('/api/tiempo', methods=['GET'])
def obtener_tiempo():
    """Endpoint para obtener el tiempo actual"""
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

@app.route('/api/configuracion', methods=['GET', 'POST'])
def configuracion_reloj():
    """Endpoint para manejar configuración del reloj"""
    if request.method == 'GET':
        # Retornar configuración actual
        return jsonify({
            'formato_24h': True,
            'mostrar_segundos': True,
            'tema': 'claro',
            'vista_analogica': False
        })
    
    elif request.method == 'POST':
        # Guardar nueva configuración
        config = request.get_json()
        # Aquí podrías guardar en base de datos o archivo
        return jsonify({
            'mensaje': 'Configuración guardada exitosamente',
            'configuracion': config
        })

@app.route('/api/health', methods=['GET'])
def health_check():
    """Endpoint para verificar que el servidor está funcionando"""
    return jsonify({
        'status': 'OK',
        'mensaje': 'Servidor del reloj funcionando correctamente',
        'timestamp': datetime.now().isoformat()
    })

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)