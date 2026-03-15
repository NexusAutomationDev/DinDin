import React from 'react';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Tabs } from 'expo-router';
import { theme } from '@dindin/mobile-ui';
import { WhatsNewButton } from '../../components/features/whats-new';

export default function DashboardLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: theme.colors.primary[500],
        tabBarInactiveTintColor: theme.colors.gray[400],
        tabBarStyle: {
          backgroundColor: theme.colors.light.background,
          borderTopColor: theme.colors.light.border,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
        headerStyle: {
          backgroundColor: theme.colors.light.background,
        },
        headerTintColor: theme.colors.light.text.primary,
        headerRight: () => <WhatsNewButton />,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color }) => <FontAwesome size={24} name="home" color={color} />,
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="transactions"
        options={{
          title: 'Transações',
          tabBarIcon: ({ color }) => <FontAwesome size={24} name="list" color={color} />,
        }}
      />
      <Tabs.Screen
        name="summary"
        options={{
          title: 'Resumo',
          tabBarIcon: ({ color }) => <FontAwesome size={24} name="pie-chart" color={color} />,
        }}
      />
      <Tabs.Screen
        name="goals"
        options={{
          title: 'Metas',
          tabBarIcon: ({ color }) => <FontAwesome size={24} name="bullseye" color={color} />,
        }}
      />
      <Tabs.Screen
        name="badges"
        options={{
          title: 'Conquistas',
          tabBarIcon: ({ color}) => <FontAwesome size={24} name="trophy" color={color} />,
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Config',
          tabBarIcon: ({ color }) => <FontAwesome size={24} name="cog" color={color} />,
        }}
      />
      {/* Página de recurring transactions - não aparece na tab bar */}
      <Tabs.Screen
        name="recurring"
        options={{
          href: null,
          title: 'Recorrentes',
        }}
      />
      {/* Novas telas — acessadas via Sidebar/links internos */}
      <Tabs.Screen
        name="budget"
        options={{
          href: null,
          title: 'Orçamento',
        }}
      />
      <Tabs.Screen
        name="debts"
        options={{
          href: null,
          title: 'Dívidas',
        }}
      />
      <Tabs.Screen
        name="ai"
        options={{
          href: null,
          title: 'DinDin AI',
        }}
      />
      <Tabs.Screen
        name="investments"
        options={{
          href: null,
          title: 'Investimentos',
        }}
      />
      <Tabs.Screen
        name="net-worth"
        options={{
          href: null,
          title: 'Patrimônio',
        }}
      />
      <Tabs.Screen
        name="planning"
        options={{
          href: null,
          title: 'Planejamento',
        }}
      />
      <Tabs.Screen
        name="income"
        options={{
          href: null,
          title: 'Renda',
        }}
      />
    </Tabs>
  );
}
