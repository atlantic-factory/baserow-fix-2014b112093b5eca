export default (client) => {
  return {
    fetchAll(applicationId) {
      return client.get(`application/${applicationId}/integrations/`)
    },
    /**
     * The workspace integrations the application can use, with the shared
     * application of the workspace that owns them.
     */
    fetchAllOfWorkspace(applicationId) {
      return client.get(`application/${applicationId}/workspace-integrations/`)
    },
    create(applicationId, integrationType, values, beforeId = null) {
      const payload = {
        type: integrationType,
        ...values,
      }

      if (beforeId !== null) {
        payload.before_id = beforeId
      }

      return client.post(`application/${applicationId}/integrations/`, payload)
    },
    update(integrationId, values) {
      return client.patch(`integration/${integrationId}/`, values)
    },
    delete(integrationId) {
      return client.delete(`integration/${integrationId}/`)
    },
    /**
     * How many services and user sources use the integration, and in how many
     * applications: what deleting it breaks.
     */
    fetchUsage(integrationId) {
      return client.get(`integration/${integrationId}/usage/`)
    },
    move(integrationId, beforeId) {
      return client.patch(`integration/${integrationId}/move/`, {
        before_id: beforeId,
      })
    },
  }
}
