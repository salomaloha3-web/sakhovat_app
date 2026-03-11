import 'package:cloud_firestore/cloud_firestore.dart';

class CustomerTicket {
  final String id;
  final String userId;
  final String username;
  final String question;
  final String status;
  final DateTime createdAt;

  CustomerTicket({
    required this.id,
    required this.userId,
    required this.username,
    required this.question,
    required this.status,
    required this.createdAt,
  });

  factory CustomerTicket.fromFirestore(DocumentSnapshot doc) {
    var data = doc.data() as Map<String, dynamic>;
    return CustomerTicket(
      id: doc.id,
      userId: data['userId']?.toString() ?? '',
      username: data['username']?.toString() ?? 'Anonymous',
      question: data['question']?.toString() ?? '',
      status: data['status']?.toString() ?? 'open',
      createdAt: (data['createdAt'] as Timestamp?)?.toDate() ?? DateTime.now(),
    );
  }
}
