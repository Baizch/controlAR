#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/2226f9d819380ffa13f646ad2b900661e3910bc8438afebe746cf5e992172492/contract';
import startContract from '../../snapshots/2226f9d819380ffa13f646ad2b900661e3910bc8438afebe746cf5e992172492/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/5bdf62f022d86c8bad64e5c6bdc7acca97f8f78b028d55f21c24ff86a0577883/contract';
import endContract from '../../snapshots/5bdf62f022d86c8bad64e5c6bdc7acca97f8f78b028d55f21c24ff86a0577883/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'productos',
        column: col('categoria', 'text', {
          notNull: true,
          default: lit('almacen'),
          codecRef: { codecId: 'pg/text@1' },
        }),
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'productos',
        constraint: 'productos_categoria_check_db611def',
        expression: sql`"categoria" IN ('almacen', 'bebidas', 'higiene', 'limpieza')`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
