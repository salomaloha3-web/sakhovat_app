import 'package:flutter/material.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_storage/firebase_storage.dart';
import 'package:image_picker/image_picker.dart';
import 'dart:io';
import 'package:flutter_image_compress/flutter_image_compress.dart';
import '../../core/theme.dart';
import '../../models/category.dart';

class CategoriesScreen extends StatelessWidget {
  const CategoriesScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      body: CustomScrollView(
        slivers: [
          SliverAppBar(
            pinned: true,
            expandedHeight: 110,
            backgroundColor: Colors.white,
            flexibleSpace: const FlexibleSpaceBar(
              title: Text(
                'Категории',
                style: TextStyle(color: AppColors.textDark, fontWeight: FontWeight.w800, fontSize: 20),
              ),
              titlePadding: EdgeInsets.only(left: 20, bottom: 16),
            ),
          ),
          StreamBuilder<QuerySnapshot>(
            stream: FirebaseFirestore.instance
                .collection('categories')
                .orderBy('order')
                .snapshots(),
            builder: (context, snapshot) {
              if (snapshot.hasError) {
                return SliverFillRemaining(child: Center(child: Text('Ошибка: ${snapshot.error}')));
              }
              if (snapshot.connectionState == ConnectionState.waiting) {
                return const SliverFillRemaining(
                  child: Center(child: CircularProgressIndicator(color: AppColors.primaryRed)),
                );
              }

              final docs = snapshot.data!.docs;

              if (docs.isEmpty) {
                return SliverFillRemaining(
                  child: Center(
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Container(
                          padding: const EdgeInsets.all(24),
                          decoration: BoxDecoration(
                            gradient: AppColors.blueGradient,
                            shape: BoxShape.circle,
                          ),
                          child: const Icon(Icons.category_outlined, size: 48, color: Colors.white),
                        ),
                        const SizedBox(height: 20),
                        const Text('Нет категорий', style: TextStyle(color: AppColors.textGrey, fontSize: 16)),
                      ],
                    ),
                  ),
                );
              }

              return SliverPadding(
                padding: const EdgeInsets.all(20),
                sliver: SliverList(
                  delegate: SliverChildBuilderDelegate(
                    (context, index) {
                      final category = Category.fromFirestore(docs[index]);

                      return Container(
                        margin: const EdgeInsets.only(bottom: 14),
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(20),
                          boxShadow: [
                            BoxShadow(
                              color: Colors.black.withOpacity(0.03),
                              blurRadius: 12,
                              offset: const Offset(0, 3),
                            ),
                          ],
                        ),
                        child: Row(
                          children: [
                            Container(
                              width: 64,
                              height: 64,
                              decoration: BoxDecoration(
                                color: AppColors.background,
                                borderRadius: BorderRadius.circular(16),
                                image: category.imageUrl != null
                                    ? DecorationImage(
                                        image: NetworkImage(category.imageUrl!),
                                        fit: BoxFit.cover,
                                      )
                                    : null,
                              ),
                              child: category.imageUrl == null
                                  ? const Icon(Icons.image_not_supported_rounded, color: AppColors.textGrey)
                                  : null,
                            ),
                            const SizedBox(width: 16),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    category.name,
                                    style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16, color: AppColors.textDark),
                                  ),
                                  const SizedBox(height: 4),
                                  Text(
                                    'Порядок: ${category.order}',
                                    style: const TextStyle(color: AppColors.textGrey, fontSize: 12, fontWeight: FontWeight.bold),
                                  ),
                                ],
                              ),
                            ),
                            Switch(
                              value: category.isActive,
                              activeColor: AppColors.primaryLime,
                              onChanged: (val) {
                                FirebaseFirestore.instance.collection('categories').doc(category.id).update({'isActive': val});
                              },
                            ),
                            IconButton(
                              icon: const Icon(Icons.edit_rounded, color: AppColors.primaryBlue),
                              onPressed: () => _showCategoryDialog(context, category: category),
                            ),
                            IconButton(
                              icon: const Icon(Icons.delete_outline_rounded, color: AppColors.error),
                              onPressed: () => _confirmDelete(context, category),
                            ),
                          ],
                        ),
                      );
                    },
                    childCount: docs.length,
                  ),
                ),
              );
            },
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => _showCategoryDialog(context),
        backgroundColor: AppColors.primaryBlue,
        icon: const Icon(Icons.add_rounded, color: Colors.white),
        label: const Text('Добавить', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
      ),
    );
  }

  void _confirmDelete(BuildContext context, Category category) {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Удаление'),
        content: Text('Удалить категорию "${category.name}"?'),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Отмена', style: TextStyle(color: AppColors.textGrey)),
          ),
          ElevatedButton(
            onPressed: () {
              FirebaseFirestore.instance.collection('categories').doc(category.id).delete();
              Navigator.pop(ctx);
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.error,
              foregroundColor: Colors.white,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
            ),
            child: const Text('Удалить'),
          ),
        ],
      ),
    );
  }

  void _showCategoryDialog(BuildContext context, {Category? category}) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) => _CategoryForm(category: category),
    );
  }
}

class _CategoryForm extends StatefulWidget {
  final Category? category;
  const _CategoryForm({this.category});

  @override
  State<_CategoryForm> createState() => _CategoryFormState();
}

class _CategoryFormState extends State<_CategoryForm> {
  final _nameCtrl = TextEditingController();
  final _orderCtrl = TextEditingController();
  bool _isActive = true;
  String? _imageUrl;
  bool _isUploading = false;

  @override
  void initState() {
    super.initState();
    if (widget.category != null) {
      _nameCtrl.text = widget.category!.name;
      _orderCtrl.text = widget.category!.order.toString();
      _isActive = widget.category!.isActive;
      _imageUrl = widget.category!.imageUrl;
    } else {
      _orderCtrl.text = '0';
    }
  }

  Future<void> _pickImage() async {
    final picker = ImagePicker();
    final pickedFile = await picker.pickImage(source: ImageSource.gallery);

    if (pickedFile != null) {
      setState(() => _isUploading = true);
      try {
        final String fileName = 'category_${DateTime.now().millisecondsSinceEpoch}.jpg';
        
        // Compress Image
        final compressedImageBytes = await FlutterImageCompress.compressWithFile(
          pickedFile.path,
          minWidth: 500,
          minHeight: 500,
          quality: 85,
        );
        
        if (compressedImageBytes == null) throw Exception('Image compression failed');
        
        final Reference storageRef = FirebaseStorage.instance.ref().child('categories/$fileName');

        final UploadTask uploadTask = storageRef.putData(
          compressedImageBytes,
          SettableMetadata(contentType: 'image/jpeg'),
        );
        
        final TaskSnapshot snapshot = await uploadTask;
        
        if (snapshot.state == TaskState.success) {
          // Small delay for metadata consistency
          await Future.delayed(const Duration(milliseconds: 500));
          final String downloadUrl = await storageRef.getDownloadURL();

          setState(() {
            _imageUrl = downloadUrl;
            _isUploading = false;
          });
        } else {
          throw 'Upload failed with state: ${snapshot.state}';
        }
      } catch (e) {
        setState(() => _isUploading = false);
        if (mounted) {
          String errorMsg = e.toString();
          if (errorMsg.contains('object-not-found')) {
            errorMsg = 'Файл не найден. Проверьте правила (Rules) в Firebase Storage.';
          }
          ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Ошибка: $errorMsg'), backgroundColor: AppColors.error));
        }
      }
    }
  }

  Future<void> _save() async {
    if (_nameCtrl.text.isEmpty) return;

    final data = {
      'name': _nameCtrl.text.trim(),
      'order': int.tryParse(_orderCtrl.text) ?? 0,
      'isActive': _isActive,
      if (_imageUrl != null) 'imageUrl': _imageUrl,
      'updatedAt': FieldValue.serverTimestamp(),
    };

    if (widget.category == null) {
      data['createdAt'] = FieldValue.serverTimestamp();
      await FirebaseFirestore.instance.collection('categories').add(data);
    } else {
      await FirebaseFirestore.instance.collection('categories').doc(widget.category!.id).update(data);
    }

    if (mounted) {
      Navigator.pop(context);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: EdgeInsets.only(
        bottom: MediaQuery.of(context).viewInsets.bottom + 24,
        top: 24,
        left: 24,
        right: 24,
      ),
      decoration: const BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.vertical(top: Radius.circular(32)),
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            widget.category == null ? 'Новая категория' : 'Редактировать',
            style: const TextStyle(fontSize: 24, fontWeight: FontWeight.w900, color: AppColors.textDark),
          ),
          const SizedBox(height: 24),
          
          // Image picker
          Center(
            child: GestureDetector(
              onTap: _isUploading ? null : _pickImage,
              child: Container(
                width: 100,
                height: 100,
                decoration: BoxDecoration(
                  color: AppColors.background,
                  borderRadius: BorderRadius.circular(24),
                  image: _imageUrl != null
                      ? DecorationImage(image: NetworkImage(_imageUrl!), fit: BoxFit.cover)
                      : null,
                  border: Border.all(color: AppColors.textGrey.withOpacity(0.2)),
                ),
                child: _isUploading
                    ? const Center(child: CircularProgressIndicator(color: AppColors.primaryBlue))
                    : _imageUrl == null
                        ? const Icon(Icons.add_a_photo_rounded, color: AppColors.textGrey, size: 32)
                        : null,
              ),
            ),
          ),
          const SizedBox(height: 24),

          TextField(
            controller: _nameCtrl,
            decoration: InputDecoration(
              labelText: 'Название категории',
              prefixIcon: const Icon(Icons.label_outline_rounded, color: AppColors.primaryBlue, size: 20),
              filled: true,
              fillColor: AppColors.background,
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(16), borderSide: BorderSide.none),
            ),
          ),
          const SizedBox(height: 16),
          Row(
            children: [
              Expanded(
                child: TextField(
                  controller: _orderCtrl,
                  keyboardType: TextInputType.number,
                  decoration: InputDecoration(
                    labelText: 'Порядок (сортировка)',
                    prefixIcon: const Icon(Icons.sort_rounded, color: AppColors.primaryBlue, size: 20),
                    filled: true,
                    fillColor: AppColors.background,
                    border: OutlineInputBorder(borderRadius: BorderRadius.circular(16), borderSide: BorderSide.none),
                  ),
                ),
              ),
              const SizedBox(width: 16),
              Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Text('Активна', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: AppColors.textGrey)),
                  Switch(
                    value: _isActive,
                    activeColor: AppColors.primaryLime,
                    onChanged: (val) => setState(() => _isActive = val),
                  ),
                ],
              ),
            ],
          ),
          const SizedBox(height: 32),
          SizedBox(
            width: double.infinity,
            height: 56,
            child: ElevatedButton(
              onPressed: _isUploading ? null : _save,
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.primaryBlue,
                foregroundColor: Colors.white,
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                elevation: 0,
              ),
              child: const Text('Сохранить', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
            ),
          ),
        ],
      ),
    );
  }
}
