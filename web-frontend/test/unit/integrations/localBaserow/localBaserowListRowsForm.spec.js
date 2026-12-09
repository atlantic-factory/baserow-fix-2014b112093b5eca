import flushPromises from 'flush-promises'
import { TestApp } from '@baserow/test/helpers/testApp'
import LocalBaserowListRowsForm from '@baserow/modules/integrations/localBaserow/components/services/LocalBaserowListRowsForm'

const WORKSPACE = { id: 1 }
const HIDDEN_TABLE = { id: 1, name: 'Contacts' }
const VISIBLE_TABLE = { id: 2, name: 'Orders' }
// This form keeps the view picker, so the table selector reads `views`.
const DATABASES = [
  {
    id: 100,
    name: 'Customers',
    tables: [HIDDEN_TABLE, VISIBLE_TABLE],
    views: [],
  },
]
const serviceType = { supportedTables: (tables) => tables }

describe('LocalBaserowListRowsForm', () => {
  let testApp = null

  beforeEach(() => {
    testApp = new TestApp()
    // What the backend answers for the fields of a table the reader may not see.
    testApp.mock
      .onGet(`/database/fields/table/${HIDDEN_TABLE.id}/`)
      .reply(401, {
        error: 'PERMISSION_DENIED',
        detail:
          "You don't have the required permission to execute this operation.",
      })
    testApp.mockServer.createFields({ id: 100 }, VISIBLE_TABLE, [
      { name: 'Name', type: 'text' },
    ])
  })

  afterEach(async () => {
    await testApp.afterEach()
  })

  const mountForm = async (table, tableAccessible) => {
    const wrapper = await testApp.mount(LocalBaserowListRowsForm, {
      props: {
        application: { id: 1, integrations: [] },
        serviceType,
        service: {
          type: 'local_baserow_list_rows',
          table_id: table.id,
          table_accessible: tableAccessible,
        },
        defaultValues: { table_id: table.id },
        databases: DATABASES,
      },
      global: { provide: { workspace: WORKSPACE } },
    })
    await flushPromises()
    return wrapper
  }

  const fieldRequests = (table) =>
    testApp.mock.history.get.filter(
      ({ url }) => url === `/database/fields/table/${table.id}/`
    )

  test('the fields of a table the reader may not see are not requested', async () => {
    await mountForm(HIDDEN_TABLE, false)

    expect(fieldRequests(HIDDEN_TABLE)).toHaveLength(0)
    expect(testApp.store.state.toast.items).toEqual([])
  })

  test('the fields of an accessible table are still loaded', async () => {
    await mountForm(VISIBLE_TABLE, true)

    expect(fieldRequests(VISIBLE_TABLE)).toHaveLength(1)
    expect(testApp.store.state.toast.items).toEqual([])
  })

  test('picking another table loads its fields', async () => {
    const wrapper = await mountForm(HIDDEN_TABLE, false)

    wrapper
      .findComponent({ name: 'LocalBaserowTableSelector' })
      .vm.onTableSelect(VISIBLE_TABLE.id)
    await flushPromises()

    expect(fieldRequests(VISIBLE_TABLE)).toHaveLength(1)
    expect(fieldRequests(HIDDEN_TABLE)).toHaveLength(0)
    expect(testApp.store.state.toast.items).toEqual([])
  })
})
