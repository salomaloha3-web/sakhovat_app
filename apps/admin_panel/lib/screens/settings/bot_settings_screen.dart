import 'package:flutter/material.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import '../../core/theme.dart';

class BotSettingsScreen extends StatefulWidget {
  const BotSettingsScreen({super.key});

  @override
  State<BotSettingsScreen> createState() => _BotSettingsScreenState();
}

class _BotSettingsScreenState extends State<BotSettingsScreen> {
  final TextEditingController _promptController = TextEditingController();
  final TextEditingController _welcomeMsgController = TextEditingController();
  final TextEditingController _addressesMsgController = TextEditingController();
  final TextEditingController _promoMsgController = TextEditingController();
  
  // System Texts
  final TextEditingController _searchPromptController = TextEditingController();
  final TextEditingController _aiPromptController = TextEditingController();
  final TextEditingController _notFoundController = TextEditingController();
  final TextEditingController _operatorCalledController = TextEditingController();
  final TextEditingController _fallbackController = TextEditingController();
  final TextEditingController _btnCancelController = TextEditingController();
  final TextEditingController _btnOperatorController = TextEditingController();
  
  bool _isBotActive = true;
  bool _isLoading = true;
  List<Map<String, dynamic>> _menuButtons = [];

  @override
  void initState() {
    super.initState();
    _loadSettings();
  }

  Future<void> _loadSettings() async {
    try {
      final doc = await FirebaseFirestore.instance.collection('settings').doc('bot').get();
      
      final defaultPrompt = '''Ты — опытный фармацевт-консультант сети аптек "Саховат" в Таджикистане. 
Твоя задача — вежливо и профессионально отвечать на вопросы клиентов о лекарствах, здоровье и красоте.

ПРАВИЛА:
1. Отвечай кратко и по делу.
2. ВСЕГДА добавляй в конце ответа дисклеймер: "⚠️ Пожалуйста, проконсультируйтесь с врачом перед приемом любых лекарств."
3. Используй дружелюбный тон.
4. Если вопрос не касается медицины или аптеки, вежливо откажись отвечать.
5. Пиши на русском языке (если клиент не перейдет на таджикский).''';

      if (doc.exists) {
        final data = doc.data()!;
        setState(() {
          _promptController.text = (data['systemPrompt'] == null || data['systemPrompt'].toString().isEmpty) 
              ? defaultPrompt 
              : data['systemPrompt'];
              
          _welcomeMsgController.text = data['welcomeMessage'] ?? 'Салом! 🌿 Добро пожаловать в сервис поддержки аптек "Саховат".\n\nЯ — ваш умный помощник на базе Gemini AI. Могу найти лекарства или проконсультировать по здоровью.\n\nЧто вас интересует?';
          _addressesMsgController.text = data['addressesMessage'] ?? '📍 Мы находимся здесь:\n1. Центральный филиал: ул. Навои, 12\n2. Филиал Юнусабад: кв-л 4, д. 2\n\nРаботаем круглосуточно! 🕒';
          _promoMsgController.text = data['promoMessage'] ?? '🎁 Сейчас у нас действуют скидки на витамины -20%!';
          
          _searchPromptController.text = data['textSearchPrompt'] ?? 'Введите название лекарства (например: Парацетамол):';
          _aiPromptController.text = data['textAiPrompt'] ?? 'Я слушаю! 🧠 Напишите ваш вопрос, и наш искусственный интеллект-фармацевт ответит вам сразу.\n\n(Если вопрос будет слишком сложным, я передам его человеку).';
          _notFoundController.text = data['textNotFound'] ?? '😔 К сожалению, по вашему запросу ничего не найдено. Попробуйте другое название.';
          _operatorCalledController.text = data['textOperatorCalled'] ?? '✅ Ваша заявка передана дежурному фармацевту. Он свяжется с вами в чате в ближайшее время.';
          _fallbackController.text = data['textFallback'] ?? 'Извините, сейчас я понимаю только текстовые сообщения. Пожалуйста, напишите ваш вопрос текстом или воспользуйтесь кнопками меню. 📝';
          _btnCancelController.text = data['btnCancel'] ?? '❌ Отмена';
          _btnOperatorController.text = data['btnOperator'] ?? '👨‍⚕️ Позвать оператора';
              
          _isBotActive = data['isActive'] ?? true;
          
          // Load menu buttons or set defaults if missing
          if (data['menuButtons'] != null) {
            _menuButtons = List<Map<String, dynamic>>.from(data['menuButtons']);
          } else {
            _menuButtons = [
              {'text': '🔍 Найти лекарство', 'action': 'search', 'isActive': true, 'row': 0},
              {'text': '📍 Адреса аптек', 'action': 'addresses', 'isActive': true, 'row': 0},
              {'text': '💊 Акции', 'action': 'promo', 'isActive': true, 'row': 1},
              {'text': '👨‍⚕️ Задать вопрос (AI)', 'action': 'ask_ai', 'isActive': true, 'row': 1},
            ];
          }
          _isLoading = false;
        });
      } else {
        setState(() {
          _promptController.text = defaultPrompt;
          _welcomeMsgController.text = 'Салом! 🌿 Добро пожаловать в сервис поддержки аптек "Саховат".\n\nЯ — ваш умный помощник на базе Gemini AI. Могу найти лекарства или проконсультировать по здоровью.\n\nЧто вас интересует?';
          _addressesMsgController.text = '📍 Мы находимся здесь:\n1. Центральный филиал: ул. Навои, 12\n2. Филиал Юнусабад: кв-л 4, д. 2\n\nРаботаем круглосуточно! 🕒';
          _promoMsgController.text = '🎁 Сейчас у нас действуют скидки на витамины -20%!';
          
          _searchPromptController.text = 'Введите название лекарства (например: Парацетамол):';
          _aiPromptController.text = 'Я слушаю! 🧠 Напишите ваш вопрос, и наш искусственный интеллект-фармацевт ответит вам сразу.\n\n(Если вопрос будет слишком сложным, я передам его человеку).';
          _notFoundController.text = '😔 К сожалению, по вашему запросу ничего не найдено. Попробуйте другое название.';
          _operatorCalledController.text = '✅ Ваша заявка передана дежурному фармацевту. Он свяжется с вами в чате в ближайшее время.';
          _fallbackController.text = 'Извините, сейчас я понимаю только текстовые сообщения. Пожалуйста, напишите ваш вопрос текстом или воспользуйтесь кнопками меню. 📝';
          _btnCancelController.text = '❌ Отмена';
          _btnOperatorController.text = '👨‍⚕️ Позвать оператора';
          _isLoading = false;
        });
      }
    } catch (e) {
      setState(() => _isLoading = false);
    }
  }

  Future<void> _saveSettings() async {
    try {
      await FirebaseFirestore.instance.collection('settings').doc('bot').set({
        'systemPrompt': _promptController.text.trim(),
        'welcomeMessage': _welcomeMsgController.text.trim(),
        'addressesMessage': _addressesMsgController.text.trim(),
        'promoMessage': _promoMsgController.text.trim(),
        'textSearchPrompt': _searchPromptController.text.trim(),
        'textAiPrompt': _aiPromptController.text.trim(),
        'textNotFound': _notFoundController.text.trim(),
        'textOperatorCalled': _operatorCalledController.text.trim(),
        'textFallback': _fallbackController.text.trim(),
        'btnCancel': _btnCancelController.text.trim(),
        'btnOperator': _btnOperatorController.text.trim(),
        'isActive': _isBotActive,
        'menuButtons': _menuButtons,
        'updatedAt': FieldValue.serverTimestamp(),
      });
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: const Text('Настройки сохранены!'),
            backgroundColor: AppColors.primaryBlue,
          ),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Ошибка: $e'), backgroundColor: AppColors.error),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return const Scaffold(
        backgroundColor: AppColors.background,
        body: Center(child: CircularProgressIndicator(color: AppColors.primaryBlue)),
      );
    }

    return DefaultTabController(
      length: 3,
      child: Scaffold(
        backgroundColor: AppColors.background,
        appBar: AppBar(
          title: const Text('Управление Ботом'),
          bottom: TabBar(
            indicatorColor: AppColors.primaryBlue,
            indicatorWeight: 3,
            labelColor: AppColors.primaryBlue,
            unselectedLabelColor: AppColors.textGrey,
            labelStyle: const TextStyle(fontWeight: FontWeight.w800, fontSize: 13, letterSpacing: 0.5),
            tabs: const [
              Tab(text: 'ГЛАВНОЕ', icon: Icon(Icons.settings_suggest_rounded)),
              Tab(text: 'ТЕКСТЫ', icon: Icon(Icons.message_rounded)),
              Tab(text: 'КНОПКИ МЕНЮ', icon: Icon(Icons.grid_view_rounded)),
            ],
          ),
        ),
        body: TabBarView(
          children: [
            // ВКЛАДКА 1: ГЛАВНЫЕ НАСТРОЙКИ
            SingleChildScrollView(
              padding: const EdgeInsets.all(20),
              child: Column(
                children: [
                  _buildStatusCard(),
                  const SizedBox(height: 20),
                  _buildAICard(),
                ],
              ),
            ),
            // ВКЛАДКА 2: ТЕКСТЫ
            SingleChildScrollView(
              padding: const EdgeInsets.all(20),
              child: Column(
                children: [
                   _buildTextsCard(),
                ],
              ),
            ),
            // ВКЛАДКА 3: КНОПКИ МЕНЮ
            SingleChildScrollView(
              padding: const EdgeInsets.all(20),
              child: Column(
                children: [
                  _buildMenuButtonsCard(),
                ],
              ),
            ),
          ],
        ),
        bottomNavigationBar: _buildSaveButton(),
      ),
    );
  }

  Widget _buildStatusCard() {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: _cardDecoration(),
      child: SwitchListTile(
        contentPadding: EdgeInsets.zero,
        title: Text(
          _isBotActive ? 'РОБОТ ВКЛЮЧЕН' : 'РОБОТ ОСТАНОВЛЕН',
          style: TextStyle(
            fontWeight: FontWeight.w900,
            fontSize: 16,
            color: _isBotActive ? AppColors.primaryBlue : AppColors.error,
          ),
        ),
        subtitle: const Text('Глобальный статус работы бота в Telegram'),
        value: _isBotActive,
        activeColor: AppColors.primaryBlue,
        onChanged: (val) => setState(() => _isBotActive = val),
      ),
    );
  }

  Widget _buildAICard() {
    return Container(
      padding: const EdgeInsets.all(24),
      decoration: _cardDecoration(),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _sectionHeader(Icons.psychology_rounded, 'Интеллект ИИ', AppColors.blueGradient),
          const SizedBox(height: 20),
          const Text(
            'СИСТЕМНЫЙ ПРОМПТ',
            style: TextStyle(color: AppColors.textGrey, fontWeight: FontWeight.w800, fontSize: 10, letterSpacing: 1),
          ),
          const SizedBox(height: 12),
          TextField(
            controller: _promptController,
            maxLines: 8,
            style: const TextStyle(fontSize: 14, height: 1.5),
            decoration: InputDecoration(
              filled: true,
              fillColor: AppColors.background,
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(16), borderSide: BorderSide.none),
              contentPadding: const EdgeInsets.all(16),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildTextsCard() {
    return Container(
      padding: const EdgeInsets.all(24),
      decoration: _cardDecoration(),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _sectionHeader(Icons.chat_bubble_outline_rounded, 'Тексты сообщений', AppColors.blueGradient),
          const SizedBox(height: 20),
          _buildTextFieldLabel('ПРИВЕТСТВЕННОЕ СООБЩЕНИЕ'),
          _buildTextField(_welcomeMsgController, maxLines: 5),
          const SizedBox(height: 20),
          _buildTextFieldLabel('АДРЕСА АПТЕК (КНОПКА)'),
          _buildTextField(_addressesMsgController, maxLines: 4),
          const SizedBox(height: 20),
          _buildTextFieldLabel('АКЦИИ (КНОПКА)'),
          _buildTextField(_promoMsgController, maxLines: 3),
          const SizedBox(height: 32),
          
          _sectionHeader(Icons.info_outline_rounded, 'Системные Подсказки', AppColors.limeGradient),
          const SizedBox(height: 20),
          _buildTextFieldLabel('ЗАПРОС НАЗВАНИЯ ДЛЯ ПОИСКА'),
          _buildTextField(_searchPromptController, maxLines: 2),
          const SizedBox(height: 20),
          _buildTextFieldLabel('ЕСЛИ НИЧЕГО НЕ НАЙДЕНО'),
          _buildTextField(_notFoundController, maxLines: 2),
          const SizedBox(height: 20),
          _buildTextFieldLabel('ПРИГЛАШЕНИЕ ИИ (AI PROMPT)'),
          _buildTextField(_aiPromptController, maxLines: 3),
          const SizedBox(height: 20),
          _buildTextFieldLabel('ЕСЛИ ПРИШЛО ФОТО ИЛИ АУДИО'),
          _buildTextField(_fallbackController, maxLines: 2),
          const SizedBox(height: 32),

          _sectionHeader(Icons.smart_button_rounded, 'Системные Кнопки', AppColors.redGradient),
          const SizedBox(height: 20),
          _buildTextFieldLabel('КНОПКА ОТМЕНЫ'),
          _buildTextField(_btnCancelController),
          const SizedBox(height: 20),
          _buildTextFieldLabel('КНОПКА ОПЕРАТОРА'),
          _buildTextField(_btnOperatorController),
          const SizedBox(height: 20),
          _buildTextFieldLabel('НАБОР ОПЕРАТОРА ПОДКЛЮЧЕН'),
          _buildTextField(_operatorCalledController, maxLines: 2),
        ],
      ),
    );
  }

  Widget _buildTextFieldLabel(String label) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Text(
        label,
        style: const TextStyle(color: AppColors.textGrey, fontWeight: FontWeight.w800, fontSize: 10, letterSpacing: 1),
      ),
    );
  }

  Widget _buildTextField(TextEditingController controller, {int maxLines = 1}) {
    return TextField(
      controller: controller,
      maxLines: maxLines,
      style: const TextStyle(fontSize: 14, height: 1.5),
      decoration: InputDecoration(
        filled: true,
        fillColor: AppColors.background,
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(16), borderSide: BorderSide.none),
        contentPadding: const EdgeInsets.all(16),
      ),
    );
  }

  Widget _buildMenuButtonsCard() {
    return Column(
      children: _menuButtons.map((btn) {
        final index = _menuButtons.indexOf(btn);
        return Container(
          margin: const EdgeInsets.only(bottom: 16),
          padding: const EdgeInsets.all(20),
          decoration: _cardDecoration(),
          child: Column(
            children: [
              Row(
                children: [
                  Container(
                    width: 40,
                    height: 40,
                    decoration: BoxDecoration(color: AppColors.background, borderRadius: BorderRadius.circular(10)),
                    child: const Icon(Icons.edit_road_rounded, color: AppColors.textGrey, size: 20),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: TextFormField(
                      initialValue: btn['text'],
                      style: const TextStyle(fontWeight: FontWeight.w700),
                      decoration: const InputDecoration(labelText: 'Текст на кнопке', border: InputBorder.none),
                      onChanged: (val) => _menuButtons[index]['text'] = val,
                    ),
                  ),
                  Switch(
                    value: btn['isActive'],
                    activeColor: AppColors.primaryBlue,
                    onChanged: (val) => setState(() => _menuButtons[index]['isActive'] = val),
                  ),
                ],
              ),
              const Divider(),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text('Расположение (Ряд):', style: TextStyle(color: AppColors.textGrey, fontSize: 13)),
                  Row(
                    children: [0, 1, 2].map((i) {
                      final isSelected = btn['row'] == i;
                      return GestureDetector(
                        onTap: () => setState(() => _menuButtons[index]['row'] = i),
                        child: Container(
                          margin: const EdgeInsets.only(left: 8),
                          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                          decoration: BoxDecoration(
                            color: isSelected ? AppColors.primaryBlue : AppColors.background,
                            borderRadius: BorderRadius.circular(8),
                          ),
                          child: Text(
                            '${i + 1}',
                            style: TextStyle(
                              color: isSelected ? Colors.white : AppColors.textGrey,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                        ),
                      );
                    }).toList(),
                  ),
                ],
              ),
            ],
          ),
        );
      }).toList(),
    );
  }

  Widget _buildSaveButton() {
    return Padding(
      padding: const EdgeInsets.all(20),
      child: SizedBox(
        height: 56,
        child: ElevatedButton(
          onPressed: _saveSettings,
          style: ElevatedButton.styleFrom(
            backgroundColor: AppColors.primaryBlue,
            foregroundColor: Colors.white,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
            elevation: 8,
            shadowColor: AppColors.primaryBlue.withOpacity(0.4),
          ),
          child: const Text('СОХРАНИТЬ ИЗМЕНЕНИЯ', style: TextStyle(fontWeight: FontWeight.w900)),
        ),
      ),
    );
  }

  BoxDecoration _cardDecoration() {
    return BoxDecoration(
      color: Colors.white,
      borderRadius: BorderRadius.circular(24),
      boxShadow: [
        BoxShadow(color: Colors.black.withOpacity(0.04), blurRadius: 16, offset: const Offset(0, 4)),
      ],
    );
  }

  Widget _sectionHeader(IconData icon, String title, Gradient gradient) {
    return Row(
      children: [
        Container(
          padding: const EdgeInsets.all(8),
          decoration: BoxDecoration(gradient: gradient, borderRadius: BorderRadius.circular(10)),
          child: Icon(icon, color: Colors.white, size: 20),
        ),
        const SizedBox(width: 12),
        Text(title, style: const TextStyle(fontWeight: FontWeight.w900, fontSize: 17)),
      ],
    );
  }
}
