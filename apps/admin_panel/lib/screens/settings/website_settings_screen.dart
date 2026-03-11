import 'package:flutter/material.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_storage/firebase_storage.dart';
import 'package:image_picker/image_picker.dart';
import 'dart:io';
import 'package:flutter_image_compress/flutter_image_compress.dart';
import '../../core/theme.dart';

class WebsiteSettingsScreen extends StatefulWidget {
  const WebsiteSettingsScreen({super.key});

  @override
  State<WebsiteSettingsScreen> createState() => _WebsiteSettingsScreenState();
}

class _WebsiteSettingsScreenState extends State<WebsiteSettingsScreen> with SingleTickerProviderStateMixin {
  bool _isLoading = true;
  bool _isUploadingImage = false;
  late TabController _tabController;

  // --- State Variables ---

  // Hero Banner
  final TextEditingController _heroTitleCtrl = TextEditingController();
  final TextEditingController _heroSubtitleCtrl = TextEditingController();
  final TextEditingController _heroBtnTextCtrl = TextEditingController();
  final TextEditingController _stat1NumCtrl = TextEditingController();
  final TextEditingController _stat1TextCtrl = TextEditingController();
  final TextEditingController _stat2NumCtrl = TextEditingController();
  final TextEditingController _stat2TextCtrl = TextEditingController();
  List<String> _heroImageUrls = [];

  // Contact Info
  final TextEditingController _phoneCtrl = TextEditingController();
  List<String> _addresses = [];
  final TextEditingController _workingHoursCtrl = TextEditingController();
  final TextEditingController _mapUrlCtrl = TextEditingController();

  // Social Links
  final TextEditingController _telegramCtrl = TextEditingController();
  final TextEditingController _instagramCtrl = TextEditingController();
  final TextEditingController _whatsappCtrl = TextEditingController();

  // Delivery
  final TextEditingController _deliveryTitleCtrl = TextEditingController();
  final TextEditingController _deliveryTextCtrl = TextEditingController();
  final TextEditingController _paymentTextCtrl = TextEditingController();

  // About
  final TextEditingController _aboutTitleCtrl = TextEditingController();
  final TextEditingController _aboutDescCtrl = TextEditingController();

  // FAQ
  List<Map<String, dynamic>> _faqs = [];

  // Brands
  List<Map<String, dynamic>> _brands = [];

  // UI Texts
  final Map<String, TextEditingController> _uiTextCtrls = {
    'infoCard1Title': TextEditingController(),
    'infoCard1Desc': TextEditingController(),
    'infoCard2Title': TextEditingController(),
    'infoCard2Desc': TextEditingController(),
    'infoCard3Title': TextEditingController(),
    'infoCard3Desc': TextEditingController(),
    'heroBadge1': TextEditingController(),
    'heroBadge2Title': TextEditingController(),
    'heroBadge2Desc': TextEditingController(),
    'heroBadge3Title': TextEditingController(),
    'heroBadge3Desc': TextEditingController(),
    'sectionTitleCategories': TextEditingController(),
    'sectionTitleCatalogPrefix': TextEditingController(),
    'sectionTitleCatalog1': TextEditingController(),
    'sectionTitleCatalog2': TextEditingController(),
    'sectionTitleFaq1': TextEditingController(),
    'sectionTitleFaq2': TextEditingController(),
    'sectionTitleFaqDesc': TextEditingController(),
  };

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 4, vsync: this);
    _loadSettings();
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  Future<void> _loadSettings() async {
    try {
      final doc = await FirebaseFirestore.instance.collection('settings').doc('website').get();
      if (doc.exists) {
        final data = doc.data()!;
        
        if (data['heroBanner'] != null) {
          _heroTitleCtrl.text = data['heroBanner']['title'] ?? '';
          _heroSubtitleCtrl.text = data['heroBanner']['subtitle'] ?? '';
          _heroBtnTextCtrl.text = data['heroBanner']['buttonText'] ?? '';
          _stat1NumCtrl.text = data['heroBanner']['stat1Num'] ?? '';
          _stat1TextCtrl.text = data['heroBanner']['stat1Text'] ?? '';
          _stat2NumCtrl.text = data['heroBanner']['stat2Num'] ?? '';
          _stat2TextCtrl.text = data['heroBanner']['stat2Text'] ?? '';
          if (mounted) {
            setState(() {
              if (data['heroBanner']['imageUrls'] != null) {
                _heroImageUrls = List<String>.from(data['heroBanner']['imageUrls']);
              } else if (data['heroBanner']['imageUrl'] != null) {
                _heroImageUrls = [data['heroBanner']['imageUrl']];
              }
            });
          }
        }
        if (data['contactInfo'] != null) {
          _phoneCtrl.text = data['contactInfo']['phone'] ?? '';
          if (data['contactInfo']['addresses'] != null) {
            _addresses = List<String>.from(data['contactInfo']['addresses']);
          } else if (data['contactInfo']['address'] != null) {
            _addresses = [data['contactInfo']['address']];
          }
          _workingHoursCtrl.text = data['contactInfo']['workingHours'] ?? '';
          _mapUrlCtrl.text = data['contactInfo']['mapUrl'] ?? '';
        }
        if (data['socialLinks'] != null) {
          _telegramCtrl.text = data['socialLinks']['telegram'] ?? '';
          _instagramCtrl.text = data['socialLinks']['instagram'] ?? '';
          _whatsappCtrl.text = data['socialLinks']['whatsapp'] ?? '';
        }
        if (data['delivery'] != null) {
          _deliveryTitleCtrl.text = data['delivery']['title'] ?? '';
          _deliveryTextCtrl.text = data['delivery']['deliveryText'] ?? '';
          _paymentTextCtrl.text = data['delivery']['paymentText'] ?? '';
        }
        if (data['about'] != null) {
          _aboutTitleCtrl.text = data['about']['title'] ?? '';
          _aboutDescCtrl.text = data['about']['description'] ?? '';
        }
        if (data['faq'] != null) {
          _faqs = List<Map<String, dynamic>>.from(data['faq']);
        }
        if (data['brands'] != null) {
          _brands = List<Map<String, dynamic>>.from(data['brands']);
        }
        
        final uiTexts = data['uiTexts'] as Map<String, dynamic>? ?? {};
        _uiTextCtrls['infoCard1Title']?.text = uiTexts['infoCard1Title'] ?? '100% Оригинал';
        _uiTextCtrls['infoCard1Desc']?.text = uiTexts['infoCard1Desc'] ?? 'Мы гарантируем подлинность качества всех представленных медикаментов от официальных дистрибьюторов.';
        _uiTextCtrls['infoCard2Title']?.text = uiTexts['infoCard2Title'] ?? 'Наши аптеки';
        _uiTextCtrls['infoCard2Desc']?.text = uiTexts['infoCard2Desc'] ?? 'Заберите заказ в ближайшей точке или оформите доставку.';
        _uiTextCtrls['infoCard3Title']?.text = uiTexts['infoCard3Title'] ?? 'Быстрая связь';
        _uiTextCtrls['infoCard3Desc']?.text = uiTexts['infoCard3Desc'] ?? 'Позвоните нам или напишите в Telegram. Менеджеры отвечают моментально.';
        _uiTextCtrls['heroBadge1']?.text = uiTexts['heroBadge1'] ?? 'Аптека №1 в вашем городе';
        _uiTextCtrls['heroBadge2Title']?.text = uiTexts['heroBadge2Title'] ?? '10 000+';
        _uiTextCtrls['heroBadge2Desc']?.text = uiTexts['heroBadge2Desc'] ?? 'Препаратов в базе';
        _uiTextCtrls['heroBadge3Title']?.text = uiTexts['heroBadge3Title'] ?? '24/7';
        _uiTextCtrls['heroBadge3Desc']?.text = uiTexts['heroBadge3Desc'] ?? 'Без выходных';
        _uiTextCtrls['sectionTitleCategories']?.text = uiTexts['sectionTitleCategories'] ?? 'Популярные категории';
        _uiTextCtrls['sectionTitleCatalogPrefix']?.text = uiTexts['sectionTitleCatalogPrefix'] ?? 'Каталог медикаментов';
        _uiTextCtrls['sectionTitleCatalog1']?.text = uiTexts['sectionTitleCatalog1'] ?? 'Популярные';
        _uiTextCtrls['sectionTitleCatalog2']?.text = uiTexts['sectionTitleCatalog2'] ?? 'Товары';
        _uiTextCtrls['sectionTitleFaq1']?.text = uiTexts['sectionTitleFaq1'] ?? 'Ответы на';
        _uiTextCtrls['sectionTitleFaq2']?.text = uiTexts['sectionTitleFaq2'] ?? 'вопросы';
        _uiTextCtrls['sectionTitleFaqDesc']?.text = uiTexts['sectionTitleFaqDesc'] ?? 'Всё, что вам нужно знать перед оформлением заказа.';
      }
    } catch (e) {
      debugPrint('Error loading website settings: $e');
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  Future<void> _saveSettings() async {
    try {
      showDialog(context: context, barrierDismissible: false, builder: (_) => const Center(child: CircularProgressIndicator(color: AppColors.primaryLime)));

      await FirebaseFirestore.instance.collection('settings').doc('website').set({
        'heroBanner': {
          'title': _heroTitleCtrl.text.trim(),
          'subtitle': _heroSubtitleCtrl.text.trim(),
          'buttonText': _heroBtnTextCtrl.text.trim(),
          'stat1Num': _stat1NumCtrl.text.trim(),
          'stat1Text': _stat1TextCtrl.text.trim(),
          'stat2Num': _stat2NumCtrl.text.trim(),
          'stat2Text': _stat2TextCtrl.text.trim(),
          'imageUrls': _heroImageUrls,
          'imageUrl': _heroImageUrls.isNotEmpty ? _heroImageUrls.first : null, // keep mostly for backward compatibility where old clients expect it
        },
        'contactInfo': {
          'phone': _phoneCtrl.text.trim(),
          'addresses': _addresses,
          'address': _addresses.isNotEmpty ? _addresses.first : '', // Fallback
          'workingHours': _workingHoursCtrl.text.trim(),
          'mapUrl': _mapUrlCtrl.text.trim(),
        },
        'socialLinks': {
          'telegram': _telegramCtrl.text.trim(),
          'instagram': _instagramCtrl.text.trim(),
          'whatsapp': _whatsappCtrl.text.trim(),
        },
        'delivery': {
          'title': _deliveryTitleCtrl.text.trim(),
          'deliveryText': _deliveryTextCtrl.text.trim(),
          'paymentText': _paymentTextCtrl.text.trim(),
        },
        'about': {
          'title': _aboutTitleCtrl.text.trim(),
          'description': _aboutDescCtrl.text.trim(),
        },
        'uiTexts': _uiTextCtrls.map((k, v) => MapEntry(k, v.text.trim())),
        'faq': _faqs,
        'brands': _brands,
        'updatedAt': FieldValue.serverTimestamp(),
      }, SetOptions(merge: true));

      if (mounted) {
        Navigator.pop(context); // close dialog
        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Настройки сохранены!'), backgroundColor: AppColors.primaryLime));
      }
    } catch (e) {
      if (mounted) {
        Navigator.pop(context);
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Ошибка: $e'), backgroundColor: AppColors.error));
      }
    }
  }

  Future<void> _pickAndUploadImage({Function(String url)? onSuccess, String folder = 'website'}) async {
    final picker = ImagePicker();
    final pickedFile = await picker.pickImage(source: ImageSource.gallery);

    if (pickedFile != null) {
      setState(() => _isUploadingImage = true);
      try {
        final File file = File(pickedFile.path);
        final String fileName = '${folder}_${DateTime.now().millisecondsSinceEpoch}.jpg';
        
        // Compress Image
        final compressedImageBytes = await FlutterImageCompress.compressWithFile(
          pickedFile.path,
          minWidth: 800,
          minHeight: 800,
          quality: 85,
        );
        
        if (compressedImageBytes == null) throw Exception('Image compression failed');
        
        final Reference storageRef = FirebaseStorage.instance.ref().child('website/$fileName');
        
        final UploadTask uploadTask = storageRef.putData(compressedImageBytes, SettableMetadata(contentType: 'image/jpeg'));
        final TaskSnapshot snapshot = await uploadTask;
        
        if (snapshot.state == TaskState.success) {
          await Future.delayed(const Duration(milliseconds: 500));
          final String downloadUrl = await storageRef.getDownloadURL();
          
          if (onSuccess != null) {
            onSuccess(downloadUrl);
          } else {
            // Default to hero images list if no onSuccess provided (shouldn't really happen now)
            setState(() => _heroImageUrls.add(downloadUrl));
          }
        }
      } catch (e) {
        if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Ошибка загрузки фото: $e'), backgroundColor: AppColors.error));
      } finally {
        setState(() => _isUploadingImage = false);
      }
    }
  }

  // --- Add FAQ Dialog ---
  void _showAddFaqDialog([int? index]) {
    final qCtrl = TextEditingController(text: index != null ? _faqs[index]['question'] : '');
    final aCtrl = TextEditingController(text: index != null ? _faqs[index]['answer'] : '');

    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: Text(index != null ? 'Редактировать FAQ' : 'Добавить FAQ', style: const TextStyle(fontWeight: FontWeight.bold)),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(controller: qCtrl, decoration: const InputDecoration(labelText: 'Вопрос')),
            const SizedBox(height: 12),
            TextField(controller: aCtrl, decoration: const InputDecoration(labelText: 'Ответ'), maxLines: 3),
          ],
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context), child: const Text('Отмена', style: TextStyle(color: AppColors.textGrey))),
          ElevatedButton(
            style: ElevatedButton.styleFrom(backgroundColor: AppColors.primaryBlue),
            onPressed: () {
              setState(() {
                final newItem = {'question': qCtrl.text, 'answer': aCtrl.text};
                if (index != null) {
                  _faqs[index] = newItem;
                } else {
                  _faqs.add(newItem);
                }
              });
              Navigator.pop(context);
            },
            child: const Text('Сохранить', style: TextStyle(color: Colors.white)),
          ),
        ],
      ),
    );
  }

  // --- Add Address Dialog ---
  void _showAddAddressDialog([int? index]) {
    final addrCtrl = TextEditingController(text: index != null ? _addresses[index] : '');

    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: Text(index != null ? 'Редактировать адрес' : 'Добавить адрес', style: const TextStyle(fontWeight: FontWeight.bold)),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        content: TextField(controller: addrCtrl, decoration: const InputDecoration(labelText: 'Полный адрес филиала'), maxLines: 3),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context), child: const Text('Отмена', style: TextStyle(color: AppColors.textGrey))),
          ElevatedButton(
            style: ElevatedButton.styleFrom(backgroundColor: AppColors.primaryBlue),
            onPressed: () {
              if (addrCtrl.text.trim().isNotEmpty) {
                setState(() {
                  if (index != null) {
                    _addresses[index] = addrCtrl.text.trim();
                  } else {
                    _addresses.add(addrCtrl.text.trim());
                  }
                });
                Navigator.pop(context);
              }
            },
            child: const Text('Сохранить', style: TextStyle(color: Colors.white)),
          ),
        ],
      ),
    );
  }

  // --- Add Brand Dialog ---
  void _showAddBrandDialog() {
    final nameCtrl = TextEditingController();
    String? tempImageUrl;

    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (context) => StatefulBuilder(
        builder: (context, setDialogState) {
          return AlertDialog(
            title: const Text('Добавить Бренд', style: TextStyle(fontWeight: FontWeight.bold)),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
            content: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                TextField(controller: nameCtrl, decoration: const InputDecoration(labelText: 'Название бренда')),
                const SizedBox(height: 16),
                GestureDetector(
                  onTap: () async {
                    setDialogState(() => _isUploadingImage = true);
                    await _pickAndUploadImage(
                      folder: 'brands',
                      onSuccess: (url) {
                        setDialogState(() {
                          tempImageUrl = url;
                          _isUploadingImage = false;
                        });
                      }
                    );
                    setDialogState(() => _isUploadingImage = false);
                  },
                  child: Container(
                    height: 100, width: double.infinity,
                    decoration: BoxDecoration(
                      color: Colors.grey[100],
                      border: Border.all(color: Colors.grey[300]!),
                      borderRadius: BorderRadius.circular(12)
                    ),
                    child: _isUploadingImage 
                      ? const Center(child: CircularProgressIndicator()) 
                      : tempImageUrl != null
                        ? Image.network(tempImageUrl!, fit: BoxFit.contain)
                        : const Column(mainAxisAlignment: MainAxisAlignment.center, children: [
                            Icon(Icons.add_photo_alternate, color: AppColors.textGrey),
                            Text('Логотип бренда', style: TextStyle(fontSize: 12, color: AppColors.textGrey))
                          ]),
                  ),
                )
              ],
            ),
            actions: [
              TextButton(onPressed: () {
                  if (!_isUploadingImage) Navigator.pop(context);
              }, child: const Text('Отмена', style: TextStyle(color: AppColors.textGrey))),
              ElevatedButton(
                style: ElevatedButton.styleFrom(backgroundColor: AppColors.primaryBlue),
                onPressed: () {
                  if (tempImageUrl != null && nameCtrl.text.isNotEmpty) {
                    setState(() {
                      _brands.add({'name': nameCtrl.text, 'imageUrl': tempImageUrl});
                    });
                    Navigator.pop(context);
                  }
                },
                child: const Text('Добавить', style: TextStyle(color: Colors.white)),
              ),
            ],
          );
        }
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return const Scaffold(backgroundColor: AppColors.background, body: Center(child: CircularProgressIndicator(color: AppColors.primaryBlue)));
    }

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: const Text('Управление Сайтом'),
        bottom: TabBar(
          controller: _tabController,
          labelColor: AppColors.primaryBlue,
          unselectedLabelColor: AppColors.textGrey,
          indicatorColor: AppColors.primaryBlue,
          tabs: const [
            Tab(text: 'Главная'),
            Tab(text: 'Инфо-Блоки'),
            Tab(text: 'Списки (FAQ/Бренды)'),
            Tab(text: 'Тексты (UI)'),
          ],
        ),
      ),
      body: TabBarView(
        controller: _tabController,
        children: [
          // Tab 1: Hero & Contacts
          SingleChildScrollView(
            padding: const EdgeInsets.all(20),
            child: Column(
              children: [
                _buildCard('Главный блок', Icons.view_carousel, AppColors.blueGradient, [
                  _label('ЗАГОЛОВОК'), _field(_heroTitleCtrl), const SizedBox(height: 16),
                  _label('ПОДЗАГОЛОВОК'), _field(_heroSubtitleCtrl, maxLines: 2), const SizedBox(height: 16),
                  _label('ТЕКСТ КНОПКИ'), _field(_heroBtnTextCtrl),
                ]),

                const SizedBox(height: 20),
                _buildCard('Контакты', Icons.contact_phone, AppColors.limeGradient, [
                  _label('ТЕЛЕФОН'), _field(_phoneCtrl), const SizedBox(height: 16),
                  _label('ФИЛИАЛЫ (АДРЕСА)'), 
                  ..._addresses.asMap().entries.map((entry) {
                    int idx = entry.key;
                    String address = entry.value;
                    return Card(
                      color: Colors.grey[50], margin: const EdgeInsets.only(bottom: 8), shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                      child: ListTile(
                        dense: true,
                        leading: const Icon(Icons.location_on, color: AppColors.primaryLime, size: 20),
                        title: Text(address, style: const TextStyle(fontSize: 13)),
                        trailing: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            IconButton(icon: const Icon(Icons.edit, size: 18, color: AppColors.primaryBlue), onPressed: () => _showAddAddressDialog(idx)),
                            IconButton(icon: const Icon(Icons.delete, size: 18, color: AppColors.primaryRed), onPressed: () => setState(() => _addresses.removeAt(idx))),
                          ]
                        ),
                      )
                    );
                  }).toList(),
                  const SizedBox(height: 8),
                  ElevatedButton.icon(
                    style: ElevatedButton.styleFrom(backgroundColor: AppColors.limeGradient.colors.first, foregroundColor: Colors.white, shape: const StadiumBorder()),
                    onPressed: () => _showAddAddressDialog(), icon: const Icon(Icons.add, size: 18), label: const Text('Добавить филиал')
                  ),
                  const SizedBox(height: 16),
                  _label('РЕЖИМ РАБОТЫ'), _field(_workingHoursCtrl),
                  const SizedBox(height: 16),
                  _label('GOOGLE КАРТА (ссылка на виджет)'), _field(_mapUrlCtrl, maxLines: 2),
                  const Padding(
                    padding: EdgeInsets.only(top: 8.0),
                    child: Text('Создайте "Мои карты" в Google Maps или найдите место -> Поделиться -> Встраивание карт. Скопируйте ссылку внутри src="..." и вставьте.', style: TextStyle(fontSize: 11, color: AppColors.textGrey)),
                  ),
                ]),
                const SizedBox(height: 20),
                _buildCard('Соцсети', Icons.link, AppColors.redGradient, [
                  _label('TELEGRAM (ссылка)'), _field(_telegramCtrl), const SizedBox(height: 16),
                  _label('INSTAGRAM (ссылка)'), _field(_instagramCtrl), const SizedBox(height: 16),
                  _label('WHATSAPP (номер или ссылка)'), _field(_whatsappCtrl),
                ]),
                const SizedBox(height: 100),
              ],
            ),
          ),

          // Tab 2: Delivery & About
          SingleChildScrollView(
            padding: const EdgeInsets.all(20),
            child: Column(
              children: [
                _buildCard('Доставка и Оплата', Icons.local_shipping, AppColors.limeGradient, [
                  _label('ЗАГОЛОВОК БЛОКА'), _field(_deliveryTitleCtrl), const SizedBox(height: 16),
                  _label('ТЕКСТ ПРО ДОСТАВКУ'), _field(_deliveryTextCtrl, maxLines: 3), const SizedBox(height: 16),
                  _label('ТЕКСТ ПРО ОПЛАТУ'), _field(_paymentTextCtrl, maxLines: 3),
                ]),
                const SizedBox(height: 20),
                _buildCard('О компании (Почему нам доверяют)', Icons.verified_user, AppColors.blueGradient, [
                  _label('ЗАГОЛОВОК БЛОКА'), _field(_aboutTitleCtrl), const SizedBox(height: 16),
                  _label('ДЕТАЛЬНОЕ ОПИСАНИЕ'), _field(_aboutDescCtrl, maxLines: 4),
                ]),
                const SizedBox(height: 100),
              ],
            ),
          ),

          // Tab 3: Lists (FAQ, Brands)
          SingleChildScrollView(
            padding: const EdgeInsets.all(20),
            child: Column(
              children: [
                _buildCard('Вопросы и Ответы (FAQ)', Icons.question_answer, AppColors.blueGradient, [
                  ..._faqs.asMap().entries.map((entry) {
                    int idx = entry.key;
                    Map<String, dynamic> item = entry.value;
                    return Card(
                      color: Colors.grey[50], margin: const EdgeInsets.only(bottom: 8), shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                      child: ListTile(
                        dense: true,
                        title: Text(item['question'], style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                        subtitle: Text(item['answer'], maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 12)),
                        trailing: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            IconButton(icon: const Icon(Icons.edit, size: 18, color: AppColors.primaryBlue), onPressed: () => _showAddFaqDialog(idx)),
                            IconButton(icon: const Icon(Icons.delete, size: 18, color: AppColors.primaryRed), onPressed: () {
                              setState(() => _faqs.removeAt(idx));
                            }),
                          ]
                        ),
                      )
                    );
                  }).toList(),
                  const SizedBox(height: 12),
                  ElevatedButton.icon(
                    style: ElevatedButton.styleFrom(backgroundColor: AppColors.limeGradient.colors.first, foregroundColor: Colors.white, shape: const StadiumBorder()),
                    onPressed: () => _showAddFaqDialog(), icon: const Icon(Icons.add, size: 18), label: const Text('Добавить Вопрос')
                  ),
                ]),
                const SizedBox(height: 20),
                _buildCard('Бренды Партнеры (Бегущая строка)', Icons.business, AppColors.redGradient, [
                  GridView.builder(
                    shrinkWrap: true, physics: const NeverScrollableScrollPhysics(),
                    gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(crossAxisCount: 3, crossAxisSpacing: 8, mainAxisSpacing: 8, childAspectRatio: 1),
                    itemCount: _brands.length + 1,
                    itemBuilder: (context, idx) {
                      if (idx == _brands.length) {
                        return GestureDetector(
                          onTap: _showAddBrandDialog,
                          child: Container(decoration: BoxDecoration(color: Colors.grey[100], borderRadius: BorderRadius.circular(12), border: Border.all(color: Colors.grey[300]!, style: BorderStyle.solid)), child: const Center(child: Icon(Icons.add, color: AppColors.textGrey, size: 32))),
                        );
                      }
                      return Stack(
                        children: [
                          Container(
                            decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(12), border: Border.all(color: Colors.grey[200]!), image: DecorationImage(image: NetworkImage(_brands[idx]['imageUrl']), fit: BoxFit.contain)),
                          ),
                          Positioned(
                            top: 4, right: 4,
                            child: GestureDetector(
                              onTap: () => setState(() => _brands.removeAt(idx)),
                              child: Container(padding: const EdgeInsets.all(2), decoration: const BoxDecoration(color: Colors.white, shape: BoxShape.circle), child: const Icon(Icons.cancel, color: AppColors.primaryRed, size: 20))
                            )
                          )
                        ]
                      );
                    }
                  )
                ]),
                const SizedBox(height: 100),
              ],
            ),
          ),

          // Tab 4: UI Texts
          SingleChildScrollView(
            padding: const EdgeInsets.all(20),
            child: Column(
              children: [
                _buildCard('Плашки на баннере', Icons.label, AppColors.blueGradient, [
                  _label('ПЛАШКА СВЕРХУ'), _field(_uiTextCtrls['heroBadge1']!),
                ]),
                const SizedBox(height: 20),
                _buildCard('Инфо-карточки', Icons.info, AppColors.limeGradient, [
                  _label('КАРТОЧКА 1: ЗАГОЛОВОК'), _field(_uiTextCtrls['infoCard1Title']!), const SizedBox(height: 16),
                  _label('КАРТОЧКА 1: ТЕКСТ'), _field(_uiTextCtrls['infoCard1Desc']!, maxLines: 2), const SizedBox(height: 16),
                  _label('КАРТОЧКА 2: ЗАГОЛОВОК'), _field(_uiTextCtrls['infoCard2Title']!), const SizedBox(height: 16),
                  _label('КАРТОЧКА 2: ТЕКСТ'), _field(_uiTextCtrls['infoCard2Desc']!, maxLines: 2), const SizedBox(height: 16),
                  _label('КАРТОЧКА 3: ЗАГОЛОВОК'), _field(_uiTextCtrls['infoCard3Title']!), const SizedBox(height: 16),
                  _label('КАРТОЧКА 3: ТЕКСТ'), _field(_uiTextCtrls['infoCard3Desc']!, maxLines: 2),
                ]),
                const SizedBox(height: 20),
                _buildCard('Заголовки секций', Icons.title, AppColors.redGradient, [
                  _label('КАТЕГОРИИ'), _field(_uiTextCtrls['sectionTitleCategories']!), const SizedBox(height: 16),
                  _label('КАТАЛОГ (Подзаголовок)'), _field(_uiTextCtrls['sectionTitleCatalogPrefix']!), const SizedBox(height: 16),
                  _label('КАТАЛОГ (Заголовок 1)'), _field(_uiTextCtrls['sectionTitleCatalog1']!), const SizedBox(height: 16),
                  _label('КАТАЛОГ (Заголовок градиент)'), _field(_uiTextCtrls['sectionTitleCatalog2']!), const SizedBox(height: 16),
                  _label('FAQ (Начало)'), _field(_uiTextCtrls['sectionTitleFaq1']!), const SizedBox(height: 16),
                  _label('FAQ (Градиент)'), _field(_uiTextCtrls['sectionTitleFaq2']!), const SizedBox(height: 16),
                  _label('FAQ (Описание)'), _field(_uiTextCtrls['sectionTitleFaqDesc']!),
                ]),
                const SizedBox(height: 100),
              ],
            ),
          ),
        ],
      ),
      floatingActionButtonLocation: FloatingActionButtonLocation.centerFloat,
      floatingActionButton: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 20),
        child: SizedBox(
          width: double.infinity, height: 56,
          child: ElevatedButton(
            onPressed: _saveSettings,
            style: ElevatedButton.styleFrom(backgroundColor: AppColors.primaryBlue, foregroundColor: Colors.white, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)), elevation: 8, shadowColor: AppColors.primaryBlue.withOpacity(0.4)),
            child: const Text('СОХРАНИТЬ ИЗМЕНЕНИЯ', style: TextStyle(fontWeight: FontWeight.w900, letterSpacing: 0.5)),
          ),
        ),
      ),
    );
  }

  // --- Helpers ---
  Widget _buildCard(String title, IconData icon, Gradient gradient, List<Widget> children) {
    return Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(24), boxShadow: [BoxShadow(color: Colors.black.withOpacity(0.04), blurRadius: 16, offset: const Offset(0, 4))]),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          Container(padding: const EdgeInsets.all(8), decoration: BoxDecoration(gradient: gradient, borderRadius: BorderRadius.circular(10)), child: Icon(icon, color: Colors.white, size: 20)),
          const SizedBox(width: 12),
          Expanded(child: Text(title, style: const TextStyle(fontWeight: FontWeight.w900, fontSize: 16))),
        ]),
        const SizedBox(height: 24),
        ...children,
      ]),
    );
  }

  Widget _label(String text) => Padding(padding: const EdgeInsets.only(bottom: 8), child: Text(text, style: const TextStyle(color: AppColors.textGrey, fontWeight: FontWeight.w800, fontSize: 10, letterSpacing: 1)));

  Widget _field(TextEditingController controller, {int maxLines = 1}) => TextField(controller: controller, maxLines: maxLines, style: const TextStyle(fontSize: 14, height: 1.5), decoration: InputDecoration(filled: true, fillColor: AppColors.background, border: OutlineInputBorder(borderRadius: BorderRadius.circular(16), borderSide: BorderSide.none), contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12)));
}
