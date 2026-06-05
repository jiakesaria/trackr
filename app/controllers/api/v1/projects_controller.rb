# frozen_string_literal: true

module API
  module V1
    class ProjectsController < API::V1::APIController
      before_action :set_project, only: %i[show update destroy]

      def index
        projects = policy_scope(Project).includes(:issues).order(created_at: :desc)
        render json: projects.map { |p| p.as_json(include_owner).merge('issues_count' => p.issues.size) }
      end

      def show
        authorize @project
        render json: @project.as_json(include_owner)
      end

      def create
        authorize Project
        project = current_user.owned_projects.build(project_params)
        project.save!
        render json: project.as_json(include_owner).merge('issues_count' => 0), status: :created
      end

      def update
        authorize @project
        @project.update!(project_params)
        render json: @project.as_json(include_owner).merge('issues_count' => @project.issues.size)
      end

      def destroy
        authorize @project
        @project.destroy!
        head :no_content
      end

      private

      def set_project
        @project = Project.find(params[:id])
      end

      def project_params
        params.require(:project).permit(:name, :description)
      end

      def include_owner
        { include: { owner: { only: %i[id email first_name last_name] } } }
      end
    end
  end
end
