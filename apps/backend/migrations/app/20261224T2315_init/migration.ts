#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/2226f9d819380ffa13f646ad2b900661e3910bc8438afebe746cf5e992172492/contract';
import endContract from '../../snapshots/2226f9d819380ffa13f646ad2b900661e3910bc8438afebe746cf5e992172492/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'pedido_items',
        columns: [
          col('cantidad', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('pedido_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('producto_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [
          primaryKey(['pedido_id', 'producto_id']),
          checkExpression('pedido_items_cantidad_positiva_67dbd971', sql`cantidad > 0`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'pedidos',
        columns: [
          col('fecha_entrega', 'date', { codecRef: { codecId: 'pg/date-string@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('valor_final', 'numeric(12,2)', {
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 12, scale: 2 },
            },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'productos',
        columns: [
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('nombre', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('presentacion', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'productos',
        constraint: 'productos_nombre_presentacion_key',
        columns: ['nombre', 'presentacion'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'pedido_items',
        index: 'pedido_items_pedido_id_idx_57130803',
        columns: ['pedido_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'pedido_items',
        index: 'pedido_items_producto_id_idx_52b7577c',
        columns: ['producto_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'pedido_items',
        foreignKey: {
          name: 'pedido_items_pedido_id_fkey',
          columns: ['pedido_id'],
          references: { schema: 'public', table: 'pedidos', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'pedido_items',
        foreignKey: {
          name: 'pedido_items_producto_id_fkey',
          columns: ['producto_id'],
          references: { schema: 'public', table: 'productos', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
