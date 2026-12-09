import tableFields from '@baserow/modules/database/mixins/tableFields'
import serviceFiltersSync from '@baserow/modules/integrations/localBaserow/mixins/serviceFiltersSync'

export default {
  mixins: [tableFields, serviceFiltersSync],
  props: {
    application: {
      type: Object,
      required: true,
    },
    service: {
      type: Object,
      required: false,
      default: () => ({}),
    },
    serviceType: {
      type: Object,
      required: false,
      default: () => ({}),
    },
    contextData: {
      type: Object,
      required: false,
      default: () => ({
        databases: [],
      }),
    },
    /**
     * Whether this form has a reduced amount of space to work with.
     */
    small: {
      type: Boolean,
      required: false,
      default: false,
    },
    /**
     * The databases to choose a table from, supplied by the wrapper: an
     * integration for the builder and automation, the workspace for a button
     * field.
     */
    databases: {
      type: Array,
      required: false,
      default: () => [],
    },
  },
  methods: {
    /**
     * Overrides the method in the tableFields mixin. The fields of the saved
     * table are not loaded when the service says the reader may not see it,
     * as the request would only be rejected and raise a permission error.
     */
    getTableId() {
      if (
        this.service?.table_accessible === false &&
        this.service.table_id === this.values.table_id
      ) {
        return null
      }
      return this.values.table_id
    },
  },
}
