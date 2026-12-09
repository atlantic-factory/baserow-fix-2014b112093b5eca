import flushPromises from 'flush-promises'
import { TestApp } from '@baserow/test/helpers/testApp'
import LocalBaserowListRowsForm from '@baserow/modules/integrations/localBaserow/components/services/LocalBaserowListRowsForm'

const WORKSPACE = { id: 1 }
// This form keeps the view picker, so the table selector reads `views`.
const DATABASES = [
  {
    id: 100,
    name: 'Customers',
    tables: [
      { id: 1, name: 'Contacts' },
      { id: 2, name: 'Companies' },
    ],
    views: [],
  },
]

describe('LocalBaserowListRowsForm', () => {
  let testApp = null

  beforeEach(() => {
    testApp = new TestApp()
  })

  afterEach(async () => {
    await testApp.afterEach()
  })

  const mountForm = async (service) =>
    testApp.mount(LocalBaserowListRowsForm, {
      props: {
        application: { id: 1, integrations: [] },
        serviceType: { supportedTables: (tables) => tables },
        service: { type: 'local_baserow_list_rows', ...service },
        defaultValues: { table_id: service.table_id, default_result_count: 20 },
        databases: DATABASES,
      },
      global: { provide: { workspace: WORKSPACE } },
    })

  const chooseTable = async (wrapper, tableId) => {
    const selector = wrapper.findComponent({
      name: 'LocalBaserowTableSelector',
    })
    selector.vm.onTableSelect(tableId)
    await flushPromises()
  }

  const fieldRequests = () =>
    testApp.mock.history.get
      .map(({ url }) => url)
      .filter((url) => url.startsWith('/database/fields/table/'))

  test('the fields of a table the reader may not see are not loaded', async () => {
    // The request would be rejected, and the reader would be told they lack a
    // permission for something they never asked to do.
    await mountForm({ table_id: 1, table_accessible: false })
    await flushPromises()

    expect(fieldRequests()).toEqual([])
  })

  test('the fields of an accessible table are loaded', async () => {
    testApp.mockServer.createFields({ id: 100 }, { id: 1 }, [
      { name: 'Name', type: 'text' },
    ])

    const wrapper = await mountForm({ table_id: 1, table_accessible: true })
    await flushPromises()

    expect(fieldRequests()).toEqual(['/database/fields/table/1/'])
    expect(wrapper.vm.tableFields.map(({ name }) => name)).toEqual(['Name'])
  })

  test('picking another table loads its fields', async () => {
    // The flag describes the saved table, not the one just picked.
    testApp.mockServer.createFields({ id: 100 }, { id: 2 }, [
      { name: 'Company', type: 'text' },
    ])
    const wrapper = await mountForm({ table_id: 1, table_accessible: false })
    await flushPromises()

    await chooseTable(wrapper, 2)

    expect(fieldRequests()).toEqual(['/database/fields/table/2/'])
    expect(wrapper.vm.tableFields.map(({ name }) => name)).toEqual(['Company'])
  })
})
