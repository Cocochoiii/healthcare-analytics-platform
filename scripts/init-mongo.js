// MedSync Pro - MongoDB Initialization

db = db.getSiblingDB('medsync');

// Create collections
db.createCollection('analytics_events');
db.createCollection('vital_history');
db.createCollection('ml_predictions');
db.createCollection('audit_logs');

// Create indexes
db.analytics_events.createIndex({ 'eventType': 1, 'timestamp': -1 });
db.analytics_events.createIndex({ 'patientId': 1, 'timestamp': -1 });
db.ml_predictions.createIndex({ 'patientId': 1, 'timestamp': -1 });
db.ml_predictions.createIndex({ 'modelType': 1 });
db.audit_logs.createIndex({ 'userId': 1, 'timestamp': -1 });
db.audit_logs.createIndex({ 'action': 1 });

print('MedSync MongoDB initialization completed');
