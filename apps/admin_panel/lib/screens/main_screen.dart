import 'package:flutter/material.dart';
import 'tickets/tickets_screen.dart';
import 'inventory/inventory_screen.dart';
import 'inventory/categories_screen.dart';
import 'settings/bot_settings_screen.dart';
import 'settings/website_settings_screen.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import '../core/theme.dart';

class MainScreen extends StatefulWidget {
  const MainScreen({super.key});

  @override
  State<MainScreen> createState() => _MainScreenState();
}

class _MainScreenState extends State<MainScreen> {
  int _selectedIndex = 0;

  final List<Widget> _screens = [
    const TicketsScreen(),
    const InventoryScreen(),
    const CategoriesScreen(),
    const BotSettingsScreen(),
    const WebsiteSettingsScreen(),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      body: Row(
        children: [
          Container(
            decoration: BoxDecoration(
              color: Colors.white,
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withOpacity(0.04),
                  blurRadius: 10,
                  offset: const Offset(2, 0),
                ),
              ],
            ),
            child: LayoutBuilder(
              builder: (context, constraints) {
                return SingleChildScrollView(
                  child: ConstrainedBox(
                    constraints: BoxConstraints(minHeight: constraints.maxHeight),
                    child: IntrinsicHeight(
                      child: Column(
                        children: [
                          Expanded(
                            child: NavigationRail(
                              selectedIndex: _selectedIndex,
                              onDestinationSelected: (index) {
                                setState(() => _selectedIndex = index);
                              },
                              labelType: NavigationRailLabelType.all,
                              leading: Column(
                                children: [
                                  const SizedBox(height: 24),
                                  Container(
                                    width: 48,
                                    height: 48,
                                    decoration: BoxDecoration(
                                      borderRadius: BorderRadius.circular(14),
                                    ),
                                    child: ClipRRect(
                                      borderRadius: BorderRadius.circular(14),
                                      child: Image.asset(
                                        'assets/logo.png',
                                        fit: BoxFit.cover,
                                        errorBuilder: (_, __, ___) => Container(
                                          decoration: BoxDecoration(
                                            gradient: AppColors.blueGradient,
                                            borderRadius: BorderRadius.circular(14),
                                          ),
                                          child: const Icon(Icons.favorite, color: Colors.white, size: 24),
                                        ),
                                      ),
                                    ),
                                  ),
                                  const SizedBox(height: 24),
                                ],
                              ),
                              destinations: const [
                                NavigationRailDestination(
                                  icon: Icon(Icons.chat_bubble_outline_rounded),
                                  selectedIcon: Icon(Icons.chat_bubble_rounded),
                                  label: Text('Тикеты'),
                                ),
                                NavigationRailDestination(
                                  icon: Icon(Icons.inventory_2_outlined),
                                  selectedIcon: Icon(Icons.inventory_2_rounded),
                                  label: Text('Склад'),
                                ),
                                NavigationRailDestination(
                                  icon: Icon(Icons.category_outlined),
                                  selectedIcon: Icon(Icons.category_rounded),
                                  label: Text('Категории'),
                                ),
                                NavigationRailDestination(
                                  icon: Icon(Icons.hub_outlined),
                                  selectedIcon: Icon(Icons.hub_rounded),
                                  label: Text('Бот'),
                                ),
                                NavigationRailDestination(
                                  icon: Icon(Icons.language_outlined),
                                  selectedIcon: Icon(Icons.language_rounded),
                                  label: Text('Сайт'),
                                ),
                              ],
                            ),
                          ),
                          // КНОПКА БЫСТРОГО ЗАПУСКА/ОСТАНОВКИ
                          Padding(
                            padding: const EdgeInsets.only(bottom: 24),
                            child: StreamBuilder<DocumentSnapshot>(
                              stream: FirebaseFirestore.instance.collection('settings').doc('bot').snapshots(),
                              builder: (context, snapshot) {
                                final isActive = snapshot.data?.get('isActive') ?? true;
                                return Column(
                                  mainAxisSize: MainAxisSize.min,
                                  children: [
                                    Container(
                                      width: 44,
                                      height: 44,
                                      decoration: BoxDecoration(
                                        gradient: isActive ? AppColors.limeGradient : null,
                                        color: isActive ? null : AppColors.error.withOpacity(0.1),
                                        borderRadius: BorderRadius.circular(14),
                                        boxShadow: isActive ? [
                                          BoxShadow(
                                            color: AppColors.primaryLime.withOpacity(0.4),
                                            blurRadius: 10,
                                            offset: const Offset(0, 4),
                                          ),
                                        ] : [],
                                      ),
                                      child: IconButton(
                                        icon: Icon(
                                          isActive ? Icons.play_arrow_rounded : Icons.stop_rounded,
                                          color: isActive ? Colors.white : AppColors.error,
                                        ),
                                        onPressed: () async {
                                          await FirebaseFirestore.instance.collection('settings').doc('bot').update({
                                            'isActive': !isActive,
                                            'updatedAt': FieldValue.serverTimestamp(),
                                          });
                                        },
                                      ),
                                    ),
                                    const SizedBox(height: 8),
                                    Text(
                                      isActive ? 'ON' : 'OFF',
                                      style: TextStyle(
                                        fontSize: 10,
                                        fontWeight: FontWeight.w900,
                                        color: isActive ? AppColors.success : AppColors.error,
                                      ),
                                    ),
                                  ],
                                );
                              },
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                );
              },
            ),
          ),
          Expanded(
            child: _screens[_selectedIndex],
          ),
        ],
      ),
    );
  }
}

class _PlaceholderScreen extends StatelessWidget {
  final String title;
  const _PlaceholderScreen({required this.title});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(title: Text(title)),
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.construction_rounded, size: 64, color: AppColors.textGrey.withOpacity(0.4)),
            const SizedBox(height: 16),
            Text('$title — скоро!', style: TextStyle(color: AppColors.textGrey)),
          ],
        ),
      ),
    );
  }
}
