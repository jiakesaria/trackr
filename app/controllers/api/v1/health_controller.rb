# frozen_string_literal: true

module API
  module V1
    class HealthController < API::V1::APIController
      skip_before_action :authenticate_user!
      skip_after_action :verify_authorized

      def status
        render json: { online: true }
      end

      def healthz
        ActiveRecord::Base.connection.execute('SELECT 1')
        render json: { status: 'ok', db: 'connected' }
      rescue StandardError
        render json: { status: 'ok', db: 'disconnected' }, status: :service_unavailable
      end
    end
  end
end
